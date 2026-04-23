const express = require('express');
const router = express.Router();
const MarketPrice = require('../models/MarketPrice');
const User = require('../models/User');

const extractResponseText = (responseJson) => {
  if (responseJson?.output_text) {
    return String(responseJson.output_text).trim();
  }

  const segments = [];
  for (const item of responseJson?.output || []) {
    for (const content of item?.content || []) {
      if (content?.type === 'output_text' && content?.text) {
        segments.push(content.text);
      }
    }
  }

  return segments.join('\n').trim();
};

const getOfflineHelpReply = (message, language = 'mr') => {
  const normalized = String(message || '').toLowerCase();

  const replies = {
    mr: {
      register: 'नोंदणीसाठी Register पेजवर जा, पूर्ण नाव, वापरकर्ता नाव, ईमेल, फोन, पासवर्ड भरा, भूमिका निवडा आणि सबमिट करा. मंजुरीनंतर लॉगिन करता येईल.',
      login: 'Login पेजवर वापरकर्ता नाव/ईमेल आणि पासवर्ड टाका. खाते मंजूर असल्यास डॅशबोर्ड उघडेल.',
      addCrop: 'लॉगिननंतर Add Crop मध्ये जा. पीक नाव, प्रमाण, एकक, मूळ किंमत आणि वाहन क्रमांक/नाव भरून सबमिट करा.',
      bids: 'My Crops मध्ये bidding असलेले पीक निवडा, View Bids वर क्लिक करा. तिथे बोली स्वीकारू किंवा नाकारू शकता.',
      transactions: 'Transactions पेजवर तारीख, पीक, प्रमाण, वाहन, किंमत, एकूण रक्कम आणि पावती कोड दिसेल.',
      reset: 'Forgot Password वर क्लिक करा, ईमेल टाका, OTP पडताळा आणि नवीन पासवर्ड सेट करा.',
      fallback: 'मी नोंदणी, लॉगिन, पीक नोंदणी, बोली आणि व्यवहारांबद्दल मदत करू शकतो. कृपया प्रश्न थोडा स्पष्ट लिहा.'
    },
    en: {
      register: 'To register, open Register page, fill full name, username, email, phone, password, choose role, and submit. You can login after approval.',
      login: 'Open Login page, enter username/email and password. If approved, your dashboard opens.',
      addCrop: 'After login, open Add Crop. Enter crop names, quantity, unit, base price, and vehicle number/name, then submit.',
      bids: 'Go to My Crops, open a crop with bidding status, then click View Bids to accept/reject bids.',
      transactions: 'In Transactions page you can see date, crop, quantity, vehicle, price, total amount, and receipt code.',
      reset: 'Click Forgot Password, enter email, verify OTP, and set a new password.',
      fallback: 'I can help with registration, login, crop entry, bids, and transactions. Please ask a specific question.'
    }
  };

  const langKey = language === 'en' ? 'en' : 'mr';
  const selected = replies[langKey];

  if (/(register|registration|signup|नोंदणी|रजिस्टर)/i.test(normalized)) return selected.register;
  if (/(login|sign in|लॉगिन)/i.test(normalized)) return selected.login;
  if (/(add crop|crop|पीक|पिक)/i.test(normalized)) return selected.addCrop;
  if (/(bid|auction|बोली|लिलाव)/i.test(normalized)) return selected.bids;
  if (/(transaction|receipt|history|व्यवहार|पावती|इतिहास)/i.test(normalized)) return selected.transactions;
  if (/(forgot|reset|password|पासवर्ड)/i.test(normalized)) return selected.reset;

  return selected.fallback;
};

// @desc    Get market prices (public/authenticated)
// @route   GET /api/market-prices
// @access  Public
router.get('/market-prices', async (req, res) => {
  try {
    const prices = await MarketPrice.find().sort({ lastUpdated: -1 });
    res.json(prices);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching market prices' });
  }
});

// @desc    Get public approved officer profiles
// @route   GET /api/about/officers
// @access  Public
router.get('/about/officers', async (req, res) => {
  try {
    const officers = await User.find({
      role: 'karmachari',
      isActive: true
    })
      .select('id fullName email phone address isApproved createdAt')
      .sort({ createdAt: -1 });

    res.json({
      total: officers.length,
      officers
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching officer profiles' });
  }
});

// @desc    Bilingual farmer help chatbot response
// @route   POST /api/chatbot/help
// @access  Public
router.post('/chatbot/help', async (req, res) => {
  try {
    const { message, language = 'mr', history = [] } = req.body || {};
    const userMessage = String(message || '').trim();

    if (!userMessage) {
      return res.status(400).json({ message: 'Message is required' });
    }

    if (userMessage.length > 700) {
      return res.status(400).json({ message: 'Message too long' });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.json({ reply: getOfflineHelpReply(userMessage, language), source: 'fallback' });
    }

    const recentHistory = Array.isArray(history)
      ? history.slice(-8).map((item) => ({
          role: item?.role === 'assistant' ? 'assistant' : 'user',
          text: String(item?.text || '').slice(0, 700)
        }))
      : [];

    const historyBlock = recentHistory
      .map((item) => `${item.role.toUpperCase()}: ${item.text}`)
      .join('\n');

    const systemPrompt =
      language === 'en'
        ? `You are KrushiMitra Farmer Help Assistant for APMC Nandgaon.
Answer in simple English. Keep replies short and actionable.
Scope: registration, login, pending approval, add crop, bids, transactions, receipt code, password reset, language toggle.
If unsure, clearly say what the user should click in the app.
Do not invent backend data or legal advice.`
        : `तू KrushiMitra APMC Nandgaon साठी शेतकरी मदत सहाय्यक आहेस.
उत्तर सोप्या मराठीत दे. उत्तर लहान आणि कृतीयोग्य ठेव.
विषय: नोंदणी, लॉगिन, मंजुरी प्रतीक्षा, पीक नोंदणी, बोली, व्यवहार, पावती कोड, पासवर्ड रीसेट, भाषा बदल.
निश्चित नसल्यास अॅपमध्ये कोणत्या पेजवर जावे ते स्पष्ट सांग.
बनावट माहिती देऊ नको.`;

    const openaiModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const openaiUrl = process.env.OPENAI_API_URL || 'https://api.openai.com/v1/responses';

    const response = await fetch(openaiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: openaiModel,
        input: [
          {
            role: 'system',
            content: [{ type: 'input_text', text: systemPrompt }]
          },
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: `Conversation so far:\n${historyBlock || 'No previous chat.'}\n\nUser question: ${userMessage}`
              }
            ]
          }
        ],
        temperature: 0.2,
        max_output_tokens: 260
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI chatbot API error:', errorText);
      return res.json({ reply: getOfflineHelpReply(userMessage, language), source: 'fallback' });
    }

    const result = await response.json();
    const reply = extractResponseText(result);

    if (!reply) {
      return res.json({ reply: getOfflineHelpReply(userMessage, language), source: 'fallback' });
    }

    res.json({ reply, source: 'openai' });
  } catch (error) {
    console.error(error);
    res.json({
      reply: getOfflineHelpReply(req.body?.message, req.body?.language),
      source: 'fallback'
    });
  }
});

module.exports = router;
