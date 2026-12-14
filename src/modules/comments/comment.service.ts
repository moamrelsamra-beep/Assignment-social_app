import { NextFunction, Request, Response } from "express";
import { AppError } from "../../common/utils/globalErrorHandling";
import { successResponse } from "../../common/utils/success.response";
import PostRepository from "../../DB/repositories/post.repository";
import CommentRepository from "../../DB/repositories/comment.repository";
import NotificationRepository from "../../DB/repositories/Notification.repository.js";
import { AllowEnum } from "../../common/enum/post.enum.js";
import { NotificationTypeEnum } from "../../common/enum/notification.enum.js";
import { PostAvailability } from "../../common/utils/post.availability.js";

class CommentService {
  private readonly _postRepo = PostRepository;
  private readonly _commentRepo = CommentRepository;
  private readonly _notificationRepo = NotificationRepository;
  constructor() {}

  // POST /posts/:postId/comments   body: { content, parentId? }  (parentId => reply)
  createComment = successResponse(
    async (req: Request, res: Response, next: NextFunction) => {
      const { content, parentId } = req.body;
      const { postId } = req.params;

      const post = await this._postRepo.findOne({
        filter: { _id: postId, $or: [...PostAvailability(req)] },
      });
      if (!post) throw new AppError("post not found", 404);
      if (post.allowComment !== AllowEnum.allow)
        throw new AppError("comments are not allowed on this post", 403);

      // who gets the notification: post owner (comment) / parent comment owner (reply)
      let recipientId = post.createdBy;
      let type = NotificationTypeEnum.comment;

      if (parentId) {
        const parent = await this._commentRepo.findOne({
          filter: { _id: parentId, postId: post._id },
        });
        if (!parent) throw new AppError("parent comment not found", 404);
        if (parent.parentId)
          throw new AppError("you can not reply to a reply", 400);
        recipientId = parent.createdBy;
        type = NotificationTypeEnum.reply;
      }

      const [comment] = await this._commentRepo.create({
        content,
        postId: post._id,
        createdBy: req.user._id,
        parentId: parentId ?? null,
      });
      if (!comment) throw new AppError("failed to create comment");

      // notification only if sender != recipient
      if (recipientId.toString() !== req.user._id.toString()) {
        await this._notificationRepo.create({
          recipient_id: recipientId,
          sender_id: req.user._id,
          type,
          target_id: comment._id,
          post_id: post._id,
        });
      }

      return { data: comment, statusCode: 201 };
    },
  );

  // GET /posts/:postId/comments  -> main comments (parentId = null) + their replies nested
  getPostComments = successResponse(
    async (req: Request, res: Response, next: NextFunction) => {
      const { postId } = req.params;
      let { page = 1, limit = 10 } = req.query as {
        page: string;
        limit: string;
      };

      const post = await this._postRepo.findOne({
        filter: { _id: postId, $or: [...PostAvailability(req)] },
      });
      if (!post) throw new AppError("post not found", 404);

      const { data, meta } = await this._commentRepo.paginate({
        limit,
        page,
        search: { postId: post._id, parentId: null },
        sort: { createdAt: -1 },
        populate: [
          { path: "createdBy", select: "firstName lastName" },
          {
            path: "replies",
            options: { sort: { createdAt: 1 } },
            populate: { path: "createdBy", select: "firstName lastName" },
          },
        ],
      });

      return { data, meta, statusCode: 200 };
    },
  );

  // GET /posts/:postId/comments/:commentId  (comment + its replies)
  getComment = successResponse(
    async (req: Request, res: Response, next: NextFunction) => {
      const { postId, commentId } = req.params as {
        postId: string;
        commentId: string;
      };

      const comment = await this._commentRepo.findOne({
        filter: { _id: commentId, postId },
      });
      if (!comment) throw new AppError("comment not found", 404);

      await comment.populate({
        path: "replies",
        options: { sort: { createdAt: 1 } },
      });

      return { data: comment, statusCode: 200 };
    },
  );

  // PATCH /posts/:postId/comments/:commentId  (comment owner only)
  updateComment = successResponse(
    async (req: Request, res: Response, next: NextFunction) => {
      const { postId, commentId } = req.params as {
        postId: string;
        commentId: string;
      };
      const { content } = req.body;

      const comment = await this._commentRepo.findOne({
        filter: { _id: commentId, postId },
      });
      if (!comment) throw new AppError("comment not found", 404);

      if (comment.createdBy.toString() !== req.user._id.toString())
        throw new AppError("only the comment owner can update it", 403);

      comment.content = content;
      await comment.save();

      return { data: comment, statusCode: 200 };
    },
  );

  // DELETE /posts/:postId/comments/:commentId  (comment owner OR post owner)
  // cascade: its replies + the notifications of the comment and its replies
  deleteComment = successResponse(
    async (req: Request, res: Response, next: NextFunction) => {
      const { postId, commentId } = req.params as {
        postId: string;
        commentId: string;
      };

      const comment = await this._commentRepo.findOne({
        filter: { _id: commentId, postId },
      });
      if (!comment) throw new AppError("comment not found", 404);

      const post = await this._postRepo.findOne({ filter: { _id: postId } });

      const isCommentOwner =
        comment.createdBy.toString() === req.user._id.toString();
      const isPostOwner =
        post?.createdBy.toString() === req.user._id.toString();

      if (!isCommentOwner && !isPostOwner)
        throw new AppError(
          "only the comment owner or the post owner can delete it",
          403,
        );

      const replies = await this._commentRepo.find({
        filter: { parentId: comment._id },
        options: { select: "_id" },
      });
      const ids = [comment._id, ...replies.map((r) => r._id)];

      await this._commentRepo.deleteMany({ _id: { $in: ids } });
      await this._notificationRepo.deleteMany({ target_id: { $in: ids } });

      return { data: { message: "comment deleted" }, statusCode: 200 };
    },
  );
}
export default new CommentService();
