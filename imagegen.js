import 'dotenv/config';
import { GoogleGenAI, Type } from "@google/genai";
import * as fs from "node:fs";
// import { access } from 'fs/promises';
const desiredEffectMap = {
    "Effortless Chic": {
        "Movie Outing": "Effortless Chic - Radiates natural grace and easy sophistication, giving an impression of thoughtful, yet unpretentious style.",
    },
    "Sexy Flex": {
        "Clubbing": "Sexy Flex - Channels bold sensuality and body confidence, designed to captivate and command attention with fearless allure.",
        "Date": "Sexy Flex - Implies intimate charm and playful seduction, balanced by a confident, vibrant presence.",
    },
    "Classic Elegance": {
        "Wedding": "Classic Elegance - Communicates timeless refinement and gentle confidence, signaling grace and respect for the occasion.",
        "Business": "Classic Elegance - Exudes professionalism fused with sophistication that commands respect while remaining approachable."
    },
    "Bold Statement": {
        "Clubbing": "Bold Statement - Expresses unapologetic self-assurance and a desire to stand out from the crowd with dramatic flair.",
    },
    "Powerful Professional": {
        "Business": "Powerful Professional - Projects authority and competence, inspiring trust and admiration through clean, commanding presence",
    },
    "Romantic Glam": {
        "Wedding": "Romantic Glam - Evokes softness and allure, intertwining romantic charm that enchants and captivates in celebration of love.",

    },
    "Glamorous Diva": {
        "Date": "Glamorous Diva - Embodies star-quality charisma and high-impact glamour that dazzles in festive, high-energy environments. Creates an aura of refined sophistication with radiant confidence that commands every gaze."
    },
    "Athleisure Sophistication": {
        "Gym": "Athleisure Sophistication - Balances athletic edge with urban cool, projecting energy and wellness without compromising style.",
        "Casual Day Out": "Athleisure Sophistication - Feels understated yet polished, blending comfort with contemporary taste effortlessly."
    },
    "Edgy Avant-Garde": {
        "Clubbing": "Edgy Avant-Garde - Radiates fearless individuality and a desire to disrupt norms in a high-impact, fashion-forward way."
    },
    "Bohemian Muse": {
        "Wedding": "Bohemian Muse - Embodies free-spirited creativity and soulful connection to natural rhythms and heritage.",
    },
    "Modern Sophistication": {
        "Business": "Modern Sophistication - Combines contemporary sensibility with classic poise, reflecting a sharp, worldly outlook.",
    },
    "Gender-Neutral Expression": {
        "Casual Day Out": "Suggests adaptability and openness, comfortable in varied social settings without predefined labels."
    },
    "Eco-Conscious Appeal": {
        "Casual Day Out": "Eco-Conscious Appeal- Represents mindful respect for nature and tradition, blending ethics with aesthetics in harmonious balance."
    },
    "Casual Confidence": {
        "Casual Day Out": "Casual Confidence- Projects relaxed self-assuredness and approachability grounded in comfort and style balance.",
        "Movie Outing": "Casual Confidence - Projects relaxed self-assuredness and approachability grounded in comfort and style balance.",
        "Airport": "Casual Confidence - Embodies effortless adaptability, suggesting readiness and ease in any unfamiliar environment."
    },
    "Preppy Academia": {
        "Casual Day Out": "Preppy Academia - Projects youthful curiosity and a spirited sense of tradition with modern touches."
    }
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

async function generateRecommendation(imageBuffer, height, weight, occasion, desiredEffect, additionalNote, noMakeup, noHairChange, minimalAccessories) {
    try {
        const base64Image = imageBuffer.toString("base64");
        console.log(desiredEffect + " " + desiredEffectMap[desiredEffect]);
        if (!desiredEffectMap[desiredEffect]) {
            throw new Error(`Invalid desiredEffect: ${desiredEffect}`);
        }

        // Build prompt parts conditionally
        let promptParts = ["Suggest an outfit for person in image."];

        if (height) {
            promptParts.push(`Height: ${height}.`);
        }

        if (weight) {
            promptParts.push(`Weight: ${weight}.`);
        }

        if (occasion) {
            promptParts.push(`Occasion: ${occasion}.`);
        }

        if (desiredEffect && desiredEffectMap[desiredEffect] && desiredEffectMap[desiredEffect][occasion]) {
            promptParts.push(`Desired effect from outfit: ${desiredEffectMap[desiredEffect][occasion]}`);
        }

        promptParts.push((noMakeup) ? 'Do not make or suggest any makeup' : 'Makeup: suggest a make up that suite the person skintone, facial structure and the occasion.')


        promptParts.push((noHairChange) ? 'Do not make change to hairstyle' : 'haristyle: suggest a hairstyle that suite the person')

        if (minimalAccessories) {
            promptParts.push('Accessories: suggest minimal accessories that suite the person')
        }

        if (additionalNote) {
            promptParts.push(`Try to incorporate with high priority the following behaviour : ${additionalNote}.`);
        }

       

        promptParts.push('In "Why it works for you" section list out each items suggested and explain why it is suggested in 1 or 2 lines.');

        const promptText = promptParts.join(' ');

        const prompt = [
            { text: promptText },
            {
                inlineData: {
                    mimeType: "image/png",
                    data: base64Image,
                },
            },
        ];

        console.log('Prompt prepared:', prompt[0].text);
        const response = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        recommendations: {
                            type: Type.OBJECT,
                            properties: {
                                outfit: {
                                    type: Type.OBJECT,
                                    properties: {
                                        description: {
                                            type: Type.STRING,
                                        },
                                        items: {
                                            type: Type.ARRAY,
                                            items: {
                                                type: Type.OBJECT,
                                                properties: {
                                                    type: {
                                                        type: Type.STRING,
                                                    },
                                                    name: {
                                                        type: Type.STRING,
                                                    },
                                                    color: {
                                                        type: Type.STRING,
                                                    },
                                                    pattern: {
                                                        type: Type.STRING,
                                                    },
                                                    material: {
                                                        type: Type.STRING,
                                                    },
                                                    style_details: {
                                                        type: Type.STRING,
                                                    },
                                                },
                                                propertyOrdering: ["type", "name", "color", "pattern", "material", "style_details"],
                                            },
                                        },
                                    },
                                    propertyOrdering: ["description", "items"],
                                },
                                makeup: {
                                    type: Type.OBJECT,
                                    properties: {
                                        description: {
                                            type: Type.STRING,
                                        },
                                        style: {
                                            type: Type.STRING,
                                        },
                                        colors: {
                                            type: Type.OBJECT,
                                            properties: {
                                                eyes: {
                                                    type: Type.STRING,
                                                },
                                                cheeks: {
                                                    type: Type.STRING,
                                                },
                                                lips: {
                                                    type: Type.STRING,
                                                },
                                            },
                                            propertyOrdering: ["eyes", "cheeks", "lips"],
                                        },
                                        techniques: {
                                            type: Type.STRING,
                                        },
                                    },
                                    propertyOrdering: ["description", "style", "colors", "techniques"],
                                },
                                hairstyle: {
                                    type: Type.OBJECT,
                                    properties: {
                                        description: {
                                            type: Type.STRING,
                                        },
                                        cut: {
                                            type: Type.STRING,
                                        },
                                        styling: {
                                            type: Type.STRING,
                                        },
                                        accessories: {
                                            type: Type.STRING,
                                        },
                                    },
                                    propertyOrdering: ["description", "cut", "styling", "accessories"],
                                },
                                accessories: {
                                    type: Type.OBJECT,
                                    properties: {
                                        description: {
                                            type: Type.STRING,
                                        },
                                        jewelry: {
                                            type: Type.ARRAY,
                                            items: {
                                                type: Type.OBJECT,
                                                properties: {
                                                    item: {
                                                        type: Type.STRING,
                                                    },
                                                    material: {
                                                        type: Type.STRING,
                                                    },
                                                    style: {
                                                        type: Type.STRING,
                                                    },
                                                },
                                                propertyOrdering: ["item", "material", "style"],
                                            },
                                        },
                                        bag: {
                                            type: Type.OBJECT,
                                            properties: {
                                                type: {
                                                    type: Type.STRING,
                                                },
                                                material: {
                                                    type: Type.STRING,
                                                },
                                                color: {
                                                    type: Type.STRING,
                                                },
                                                style_details: {
                                                    type: Type.STRING,
                                                },
                                            },
                                            propertyOrdering: ["type", "material", "color", "style_details"],
                                        },
                                        shoes: {
                                            type: Type.OBJECT,
                                            properties: {
                                                type: {
                                                    type: Type.STRING,
                                                },
                                                brand_style: {
                                                    type: Type.STRING,
                                                },
                                                color: {
                                                    type: Type.STRING,
                                                },
                                            },
                                            propertyOrdering: ["type", "brand_style", "color"],
                                        },
                                    },
                                    propertyOrdering: ["description", "jewelry", "bag", "shoes"],
                                },
                            },
                            propertyOrdering: ["outfit", "makeup", "hairstyle", "accessories"],
                        },
                        whyItWorks: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING,
                            },
                        },
                        appreciationMessage: {
                            type: Type.STRING,
                        },
                    },
                    propertyOrdering: ["recommendations", "whyItWorks", "appreciationMessage"],
                },
            }
        });

        const result = JSON.parse(response.text);
        return result;
    } catch (error) {
        console.error('Error generating recommendation:', error);
        throw error;
    }
}

async function generateImage(recommendations, imageData) {
    try {
        const base64Image = imageData.toString("base64");

        const prompt = [
            { text: JSON.stringify(recommendations) },
            {
                inlineData: {
                    mimeType: "image/png",
                    data: base64Image,
                },
            },
        ];

        console.log('Image generation prompt prepared:', prompt[0].text);
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-image-preview",
            contents: prompt,
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.text) {
                console.log('Generated text:', part.text);
            } else if (part.inlineData) {
                console.log('Generated inline data of type:', part.inlineData.mimeType);
                const generatedImageData = part.inlineData.data;
                return {
                    success: true,
                    imageData: generatedImageData,
                    mimeType: part.inlineData.mimeType || 'image/png'
                };
            }
        }

        return {
            success: false,
            message: 'No image generated'
        };
    } catch (error) {
        console.error('Error generating image:', error);
        return {
            success: false,
            message: 'Failed to generate image',
            error: error.message
        };
    }
}


export { generateRecommendation, generateImage };