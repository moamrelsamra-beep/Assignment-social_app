// import type { Model } from "mongoose";
// import NotificationModel, { INotification } from "../models/Notification.model.js";
// import { DBRepository } from "./db.repository.js";

// class NotificationRepository extends DBRepository<INotification> {
//   constructor(public readonly model: Model<INotification> = NotificationModel) {
//     super(model)
//   }
// }

// export default new NotificationRepository();


import type { Model, QueryFilter } from "mongoose";
import NotificationModel, { INotification } from "../models/Notification.model.js";
import { DBRepository } from "./db.repository.js";

class NotificationRepository extends DBRepository<INotification> {
  constructor(public readonly model: Model<INotification> = NotificationModel) {
    super(model)
  }

  deleteMany(filter: QueryFilter<INotification>) {
    return this.model.deleteMany(filter);
  }
}

export default new NotificationRepository();