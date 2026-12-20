import type { IResponse } from "../requestBase.types";
import { sendRequest } from "../requsetBase";
import type { IPostRequestOption } from "./post-request-interface";

export default async function postRequest<T, D>(
  options: IPostRequestOption<D>,
): Promise<IResponse<T>> {
  return sendRequest<T, D>({ method: "POST", ...options });
}
