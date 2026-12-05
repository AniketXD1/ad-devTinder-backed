const express = require("express");

const profileRouter = express.Router();
const { userAuth } = require("../middlewares/auth");

const {
  validateEditProfileData,
  validateUpdatedPassword,
} = require("../utils/validation");
const user = require("../models/user");

const bcrypt = require("bcrypt");

profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;

    res.send(user);
  } catch (err) {
    res.status(400).send("ERROR : " + err.message);
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) {
      throw new Error("Invalid Edit Request");
    }

    const loggedInUser = req.user;

    Object.keys(req.body).forEach((key) => (loggedInUser[key] = req.body[key]));

    await loggedInUser.save();
    //res.send(`${loggedInUser.firstName} You Profile updated  Successfuly`);
    res.json({
      message: `${loggedInUser.firstName} Your Profile updated  Successfuly`,
      data: loggedInUser,
    });
  } catch (err) {
    res.status(400).send("ERROR : " + err.message);
  }
});

profileRouter.patch("/profile/password/update", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      throw new Error("Both passwords are required");
    }

    const isPasswordValid = await bcrypt.compare(
      oldPassword,
      loggedInUser.password,
    );
    if (!isPasswordValid) {
      throw new Error("Old password is incorrect");
    }
    validateUpdatedPassword(newPassword);

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    loggedInUser.password = hashedPassword;
    await loggedInUser.save();
    res.send("Password updated successfully");
  } catch (err) {
    res.status(400).send("ERROR : " + err.message);
  }
});
module.exports = profileRouter;
