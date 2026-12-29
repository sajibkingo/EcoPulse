import Notification from "../models/notification.model.js";
import User from "../models/user.model.js";

export async function createNotification({
  userId,
  title,
  message,
  type = "INFO",
  requestId = null,
}) {
  if (!userId) return null;
  return Notification.create({
    userId,
    title,
    message,
    type,
    requestId,
  });
}

export async function notifyAdmins({ title, message, type = "INFO", requestId = null }) {
  const admins = await User.find({ role: "ADMIN", isActive: { $ne: false } })
    .select("_id")
    .lean();

  if (!admins.length) return;

  await Notification.insertMany(
    admins.map((admin) => ({
      userId: admin._id,
      title,
      message,
      type,
      requestId,
    }))
  );
}
