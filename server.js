const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect("mongodb+srv://NayStudios:nieqMv7Du5s5l8im@cluster0.s36ck5j.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0", {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const userSchema = new mongoose.Schema({
  discordId: String,
  bucks: { type: Number, default: 1000 }
});

const User = mongoose.model('User', userSchema);

app.post('/bet', async (req, res) => {
  const { userId, betAmount, betColor, landedColor } = req.body;

  let user = await User.findOne({ discordId: userId });
  if (!user) {
    user = await User.create({ discordId: userId });
  }

  if (user.bucks < betAmount) {
    return res.json({ success: false, message: 'Not enough bucks!' });
  }

  let payout = 0;
  if (betColor === landedColor) {
    payout = betColor === 'green' ? betAmount * 14 : betAmount * 2;
    user.bucks += payout;
  } else {
    user.bucks -= betAmount;
  }

  await user.save();

  res.json({
    success: true,
    bucks: user.bucks,
    payout,
    won: payout > 0
  });
});

app.listen(3000, () => console.log('Server running on port 3000'));
