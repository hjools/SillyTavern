import express from 'express';
import fetch from 'node-fetch';
import { readSecret, SECRET_KEYS } from './secrets.js';

export const router = express.Router();
const API_NANOGPT = 'https://nano-gpt.com';

router.post('/models/providers', async (req, res) => {
    try {
        const { model } = req.body;
        if (!model) {
            return res.json([]);
        }

        const apiKey = readSecret(req.user.directories, SECRET_KEYS.NANOGPT);
        const headers = { 'Accept': 'application/json' };
        if (apiKey) {
            headers['Authorization'] = `Bearer ${apiKey}`;
        }

        const response = await fetch(`${API_NANOGPT}/api/models/${encodeURIComponent(model)}/providers`, {
            method: 'GET',
            headers,
        });

        if (!response.ok) {
            return res.json([]);
        }

        /** @type {any} */
        const data = await response.json();

        if (!data.supportsProviderSelection) {
            return res.json([]);
        }

        const providers = (data.providers || [])
            .filter(p => p.available !== false)
            .map(p => p.provider);

        return res.json(providers);
    } catch (error) {
        console.error(error);
        return res.sendStatus(500);
    }
});
