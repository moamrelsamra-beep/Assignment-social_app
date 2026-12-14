// import mongoose, { Types } from "mongoose";
// import { NotificationTypeEnum } from "../../common/enum/notification.enum";

// export interface INotification {
//     recipient_id: Types.ObjectId,
//     sender_id: Types.ObjectId,
//     type: NotificationTypeEnum,
//     target_id: Types.ObjectId,
//     is_read?: boolean,
// }

// const NotificationScheme = new mongoose.Schema<INotification>({
//     recipient_id: { type: Types.ObjectId, ref: "User", required: true, index: true },
//     sender_id: { type: Types.ObjectId, ref: "User", required: true },
//     type: { type: String, enum: NotificationTypeEnum, required: true },
//     // id of the post / comment / user the notification is about (depends on `type`)
//     target_id: { type: Types.ObjectId, required: true },
//     is_read: { type: Boolean, default: false },
// }, {
//     // created_at is filled automatically
//     timestamps: { createdAt: "created_at", updatedAt: false },
//     strictQuery: true,
//     toJSON: { virtuals: true },
//     toObject: { virtuals: true },
// })

// // notification_id = the document's _id
// NotificationScheme.virtual("notification_id").get(function () {
//     return this._id;
// })

// // fast "my unread notifications, newest first" queries
// NotificationScheme.index({ recipient_id: 1, is_read: 1, created_at: -1 })

// export const NotificationModel = mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationScheme);
// export default NotificationModel;

import mongoose, { Types } from "mongoose";
import { NotificationTypeEnum } from "../../common/enum/notification.enum";

export interface INotification {
    recipient_id: Types.ObjectId,
    sender_id: Types.ObjectId,
    type: NotificationTypeEnum,
    target_id: Types.ObjectId,
    post_id?: Types.ObjectId,
    is_seen?: boolean,
}

const NotificationScheme = new mongoose.Schema<INotification>({
    recipient_id: { type: Types.ObjectId, ref: "User", required: true, index: true },
    sender_id: { type: Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: NotificationTypeEnum, required: true },
    // id of the comment / reply the notification is about (depends on `type`)
    target_id: { type: Types.ObjectId, required: true, index: true },
    // the post that contains the comment (to open it from the notification)
    post_id: { type: Types.ObjectId, ref: "Post", index: true },
    is_seen: { type: Boolean, default: false },
}, {
    // created_at is filled automatically
    timestamps: { createdAt: "created_at", updatedAt: false },
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})

// notification_id = the document's _id
NotificationScheme.virtual("notification_id").get(function () {
    return this._id;
})

// fast "my unseen notifications, newest first" queries
NotificationScheme.index({ recipient_id: 1, is_seen: 1, created_at: -1 })

export const NotificationModel = mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationScheme)
export default NotificationModel;