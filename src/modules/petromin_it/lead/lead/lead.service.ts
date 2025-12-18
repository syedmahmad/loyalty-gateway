/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import { CreateLeadDto } from "../dto/lead.dto";

@Injectable()
export class LeadService {
  async create(payloads: CreateLeadDto, headers) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/lead/create`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;
    
    try {
      const response = await axios.post(baseUrl, payloads, {
        headers: {
          "auth-key": authKey,
          sub_source: headers.sub_source,
          referer: headers.referer,
          language: headers.language,
          appversion: headers.appversion,
          platform: headers.platform,
          deviceid: headers.deviceid,
          devicemodel: headers.devicemodel,
          osversion: headers.osversion,
        },
      });

      const data = response?.data ?? {};

      if (!data) {
        throw new HttpException(
          "Empty response received from lead service",
          HttpStatus.BAD_REQUEST
        );
      }

      return {
        success: true,
        message: "Success",
      };
    } catch (error: any) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error while creating lead:",
          data?.message ?? error.message
        );

        throw new HttpException(
          data?.message || "Error while creating lead",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while Error while creating lead",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
