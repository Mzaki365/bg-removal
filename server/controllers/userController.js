import pkg from "svix";
const { Webhook } = pkg;
import userModel from "../models/userModel.js"; // adjust path if needed

// POST https://localhost:4000/api/user/webhook
const clerkWebHook = async (req, res) => {
  try {
    // Create svix instance with Clerk secret
    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

    // Verify signature (IMPORTANT: use raw body, not parsed JSON)
    const evt = wh.verify(req.rawBody, {
      "svix-id": req.headers["svix-id"],
      "svix-timestamp": req.headers["svix-timestamp"],
      "svix-signature": req.headers["svix-signature"],
    });

    const { data, type } = evt;

    switch (type) {
      case "user.created": {
        const userData = {
          clerkId: data.id,
          email: data.email_addresses[0].email_address,
          firstName: data.first_name,
          lastName: data.last_name,
          photo: data.image_url,
        };
        await userModel.create(userData);
        res.json({ success: true });
        break;
      }

      case "user.updated": {
        const userData = {
          email: data.email_addresses[0].email_address,
          firstName: data.first_name,
          lastName: data.last_name,
          photo: data.image_url,
        };
        await userModel.findOneAndUpdate({ clerkId: data.id }, userData);
        res.json({ success: true });
        break;
      }

      case "user.deleted": {
        await userModel.findOneAndDelete({ clerkId: data.id });
        res.json({ success: true });
        break;
      }

      default:
        res.json({ success: false, message: "Unhandled event type" });
        break;
    }
  } catch (error) {
    console.error(error.message);
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export { clerkWebHook };
