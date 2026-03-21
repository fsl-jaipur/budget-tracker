import User from '../models/User.js';

export const registerOrLogin = async (req, res) => {
  const { name, phoneNumber, deviceType } = req.body;
  const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

  if (!name || !phoneNumber) {
    return res.status(400).json({ message: 'Name and phone number are required' });
  }

  try {
    // Check if user exists
    let user = await User.findOne({ phoneNumber });
    
    if (!user) {
      // Create new user
      user = new User({ 
        name, 
        phoneNumber, 
        deviceType: deviceType || 'unknown',
        ipAddress,
        lastLogin: new Date()
      });
      await user.save();
    } else {
      // Update metadata on every login
      user.name = name;
      user.deviceType = deviceType || user.deviceType;
      user.ipAddress = ipAddress;
      user.lastLogin = new Date();
      await user.save();
    }

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
