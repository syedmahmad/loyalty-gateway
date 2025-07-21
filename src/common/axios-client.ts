import * as dotenv from 'dotenv';
dotenv.config();
import axios from 'axios';

const axiosClient = axios.create({
  baseURL: process.env.API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosClient;
