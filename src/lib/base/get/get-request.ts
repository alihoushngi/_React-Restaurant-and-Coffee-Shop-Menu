import type { IResponse } from "../requestBase.types";
import { sendRequest } from "../requsetBase";
import type { IGetRequestOption } from "./get-request-interface";

export default async function getRequest<T, D>(
  options: IGetRequestOption<D>,
): Promise<IResponse<T>> {
  return sendRequest<T, D>({ method: "GET", ...options });
}
