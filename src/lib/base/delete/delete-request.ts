import type { IResponse } from "../requestBase.types";
import { sendRequest } from "../requsetBase";
import type { IDeleteRequestOption } from "./delete-request-interface";

export default async function deleteRequest<T, D>(
  options: IDeleteRequestOption<D>,
): Promise<IResponse<T>> {
  return sendRequest<T, D>({ method: "DELETE", ...options });
}
