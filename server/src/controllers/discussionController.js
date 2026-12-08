import db from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { toIsoTimestamp } from '../utils/dates.js';
import { notify } from '../utils/notify.js';
import { ok } from '../utils/response.js';

export async function list(req, res) {
  const tripId = req.params.tripId;
  const rows = await db('discussion_posts')
    .where({ trip_id: tripId })
    .orderBy('created_at', 'desc');

  if (rows.length === 0) {
    return ok(res, []);
  }

  const postIds = rows.map((p) => p.id);
  const replies = await db('discussion_replies')
    .whereIn('post_id', postIds)
    .orderBy('created_at', 'asc');

  const authorIds = [
    ...new Set([
      ...rows.map((p) => p.author_id),
      ...replies.map((r) => r.author_id),
    ]),
  ];

  const [users, memberships] = await Promise.all([
    db('users').whereIn('id', authorIds).select('id', 'name'),
    db('trip_members')
      .where({ trip_id: tripId, status: 'approved' })
      .whereIn('user_id', authorIds)
      .select('user_id', 'role'),
  ]);

  const userNameMap = new Map(users.map((u) => [u.id, u.name]));
  const memberRoleMap = new Map(memberships.map((m) => [m.user_id, m.role]));

  const repliesByPostId = new Map();
  for (const reply of replies) {
    const listForPost = repliesByPostId.get(reply.post_id) || [];
    listForPost.push({
      id: reply.id,
      authorId: reply.author_id,
      authorName: userNameMap.get(reply.author_id) || 'Trip Member',
      authorRole: memberRoleMap.get(reply.author_id) || 'Trip Member',
      content: reply.content,
      createdAt: toIsoTimestamp(reply.created_at),
    });
    repliesByPostId.set(reply.post_id, listForPost);
  }

  const out = rows.map((post) => ({
    id: post.id,
    authorId: post.author_id,
    authorName: userNameMap.get(post.author_id) || 'Trip Member',
    authorRole: memberRoleMap.get(post.author_id) || 'Trip Member',
    content: post.content,
    createdAt: toIsoTimestamp(post.created_at),
    replies: repliesByPostId.get(post.id) || [],
  }));

  return ok(res, out);
}

export async function createPost(req, res) {
  const post = {
    id: newId('post'),
    trip_id: req.params.tripId,
    author_id: req.user.id,
    content: req.validated.content,
    created_at: new Date(),
  };
  await db('discussion_posts').insert(post);
  await notify({
    tripId: req.params.tripId,
    actorId: req.user.id,
    type: 'Discussion',
    message: `${req.user.name} posted a new note in Discussion`,
    linkSuffix: 'discussion',
  });

  return ok(
    res,
    {
      id: post.id,
      authorId: req.user.id,
      authorName: req.user.name,
      authorRole: req.membership.role,
      content: post.content,
      createdAt: toIsoTimestamp(post.created_at),
      replies: [],
    },
    201
  );
}

export async function createReply(req, res) {
  const post = await db('discussion_posts')
    .where({ trip_id: req.params.tripId, id: req.params.postId })
    .first();
  if (!post) throw new ApiError(404, 'Discussion post not found.', 'NOT_FOUND');

  const reply = {
    id: newId('rep'),
    post_id: post.id,
    author_id: req.user.id,
    content: req.validated.content,
    created_at: new Date(),
  };
  await db('discussion_replies').insert(reply);
  const postAuthor = await db('users').where({ id: post.author_id }).first();
  await notify({
    tripId: req.params.tripId,
    actorId: req.user.id,
    type: 'Discussion',
    message: `${req.user.name} replied to ${postAuthor?.name || 'a member'}'s post in Discussion`,
    linkSuffix: 'discussion',
  });

  return ok(
    res,
    {
      id: reply.id,
      authorId: req.user.id,
      authorName: req.user.name,
      authorRole: req.membership.role,
      content: reply.content,
      createdAt: toIsoTimestamp(reply.created_at),
    },
    201
  );
}
