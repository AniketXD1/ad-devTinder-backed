const mongooes = require("mongoose");

const connectionRequestSchema = new mongooes.Schema(
  {
    fromUserId: {
      type: mongooes.Schema.Types.ObjectId,
      required: true,
    },
    toUserId: {
      type: mongooes.Schema.Types.ObjectId,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ["ignored", "interested", "accepeted", "rejected"],
        message: `{VALUE} is incorrect status type`,
      },
    },
  },
  {
    timestamps: true,
  },
);

connectionRequestSchema.pre("save", function () {
  const connectionRequest = this;
  // Check if the fromUserId is same as toUserId
  if (connectionRequest.fromUserId.equals(connectionRequest.toUserId)) {
    throw new Error("Cannot send connection request to yourself!");
  }
});
// ConnectionRequest.find({fromUserId:544343434343434, toUserId:74185229637416})
connectionRequestSchema.index({
  fromUserId: 1,
  toUserId: 1,
});
const ConnectionRequestModel = new mongooes.model(
  "ConnectionRequest",
  connectionRequestSchema,
);

module.exports = ConnectionRequestModel;
