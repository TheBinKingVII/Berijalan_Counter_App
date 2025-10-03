"use server";
import { satellite } from "@/config/api.config";
import { errorMessage } from "@/utils/error.util";
import {
  ICreateCounterRequest,
  ICounter,
  IUpdateCounterRequest,
} from "@/interfaces/services/counter.interface";
import { APIBaseResponse } from "@/interfaces/api.interface";

const API_BASE_PATH = "/api/v1/counters";

export const apiGetAllCounters = async (includeInactive: boolean = false) => {
  try {
    const res = await satellite.get<APIBaseResponse<ICounter[]>>(
      `${API_BASE_PATH}?include_inactive=${includeInactive}`
    );
    return res.data;
  } catch (e) {
    return errorMessage<ICounter[]>(e);
  }
};

export const apiGetCounterById = async (id: number) => {
  try {
    const res = await satellite.get<APIBaseResponse<ICounter>>(
      `${API_BASE_PATH}/${id}`
    );
    return res.data;
  } catch (e) {
    return errorMessage<ICounter>(e);
  }
};

export const apiCreateCounter = async (data: ICreateCounterRequest) => {
  try {
    const res = await satellite.post<APIBaseResponse<ICounter>>(
      `${API_BASE_PATH}/create`,
      data
    );
    return res.data;
  } catch (e) {
    return errorMessage<ICounter>(e);
  }
};

export const apiUpdateCounter = async (
  id: number,
  data: IUpdateCounterRequest
) => {
  try {
    const res = await satellite.put<APIBaseResponse<ICounter>>(
      `${API_BASE_PATH}/${id}`,
      data
    );
    return res.data;
  } catch (e) {
    return errorMessage<ICounter>(e);
  }
};

export const apiDeleteCounter = async (id: number) => {
  try {
    const res = await satellite.delete<APIBaseResponse<void>>(
      `${API_BASE_PATH}/${id}`
    );
    return res.data;
  } catch (e) {
    return errorMessage<void>(e);
  }
};
