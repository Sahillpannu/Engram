const registerWaitlist = (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    console.log(`[BACKEND SERVER] Waitlist registration received: ${email}`);

    return res.status(200).json({
      success: true,
      message: 'Successfully registered on the backend waitlist.',
      email
    });
  } catch (error) {
    console.error('Waitlist registration error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  registerWaitlist
};
