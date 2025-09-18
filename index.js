import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { generateImage, generateRecommendation } from './imagegen.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: 'http://localhost:3000',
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
    const { height, weight, occasion, desiredEffect, additionalNote, stylingPreference } = req.body;
    const imageFile = req.file;

    console.log('Received data:', { height, weight, occasion, desiredEffect });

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
      additionalNote,
      stylingPreference
    );
    console.log('Generated recommendation:', result.recommendations);

    const newImage = await generateImage(result.recommendations, imageFile.buffer);

    const response = {
      reasons: result.reasons,
      appreciationMessage: result.appreciationMessage,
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

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});