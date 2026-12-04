import db from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { toIsoTimestamp } from '../utils/dates.js';
import { notify } from '../utils/notify.js';
import { ok } from '../utils/response.js';

async function shapePost(post) {
  const author = await db('users').where({ id: post.author_id }).first();
  const membership = await db('trip_members')
    .where({ trip_id: post.trip_id, user_id: post.author_id, status: 'approved' })
    .first();
  const replies = await db('discussion_replies')
    .where({ post_id: post.id })
    .orderBy('created_at', 'asc');

  const shapedReplies = [];
  for (const reply of replies) {
    const replyAuthor = await db('users').where({ id: reply.author_id }).first();
    const replyMembership = await db('trip_members')
      .where({ trip_id: post.trip_id, user_id: reply.author_id, status: 'approved' })
      .first();
    shapedReplies.push({
      id: reply.id,
      authorId: reply.author_id,
      authorName: replyAuthor?.name || 'Trip Member',
      authorRole: replyMembership?.role || 'Trip Member',
      content: reply.content,
      createdAt: toIsoTimestamp(reply.created_at),
    });
  }

  return {
    id: post.id,
    authorId: post.author_id,
    authorName: author?.name || 'Trip Member',
    authorRole: membership?.role || 'Trip Member',
    content: post.content,
    createdAt: toIsoTimestamp(post.created_at),
    replies: shapedReplies,
  };
}

export async function list(req, res) {
  const rows = await db('discussion_posts')
    .where({ trip_id: req.params.tripId })
    .orderBy('created_at', 'desc');
  return ok(res, await Promise.all(rows.map(shapePost)));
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
