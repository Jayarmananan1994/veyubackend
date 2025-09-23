import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { generateImage, generateRecommendation } from './imagegen.js';
import { connectToMongoDB, checkDailyLimit, incrementImageCount, closeMongoDB } from './database.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: ['http://localhost:3000', 'https://veyuapp.onrender.com'],
  credentials: true
}));
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

app.post('/api/generateRecommendation', upload.single('imageFile'), async (req, res) => {
  try {
    const { height, weight, occasion, desiredEffect, additionalNotes,noMakeup, noHairChange, minimalAccessories } = req.body;
    const imageFile = req.file;

    console.log('Received data:', { height, weight, occasion, desiredEffect, additionalNotes,noMakeup, noHairChange, minimalAccessories });

    if (!imageFile) {
      return res.status(400).json({
        success: false,
        message: 'Image file is required'
      });
    }

    const result = await generateRecommendation(
      imageFile.buffer,
      height,
      weight,
      occasion,
      desiredEffect,
      additionalNotes,
      noMakeup==='true',
      noHairChange==='true',
      minimalAccessories==='true'
    );
    console.log('Generated recommendation:', result.recommendations);

    // Check daily image generation limit
    const limitCheck = await checkDailyLimit();
    if (!limitCheck.allowed) {
      return res.status(429).json({
        success: false,
        message: 'Daily image generation limit exceeded (10 images per day)',
        currentCount: limitCheck.count
      });
    }

    const newImage =  await generateImage(result.recommendations, imageFile.buffer);

    // Only increment count after successful image generation
    if (newImage.success) {
      await incrementImageCount();
    }

    const response = {
      reasons: result.whyItWorks,
      appreciationMessage: result.appreciationMessage,
      recommendations: result.recommendations,
      generatedImage: newImage.success ? {
        imageData: newImage.imageData,
        mimeType: newImage.mimeType
      } : null
    };

    res.json(response);
  } catch (error) {
    console.error('Error processing outfit recommendation:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Initialize MongoDB connection
await connectToMongoDB();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await closeMongoDB();
  process.exit(0);
});