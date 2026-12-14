import jwt, { type JwtPayload } from "jsonwebtoken"
import { AppError } from './../utils/globalErrorHandling';
import { type NextFunction, type Request, type Response } from 'express'
import { UserRepository } from "./../../DB/repositories/user.repository.js";

export const authentication = async (req: Request, res: Response, next: NextFunction) => {

    const { authorization } = req.headers
    if (!authorization) {
        throw new AppError("authorization not exist");
    }
    const [prefix, token] = authorization.split(" ")
    if (!token) {
        throw new AppError("token not exist");
    }
    switch (prefix) {
        case "Bearer":
            const decoded = jwt.verify(token, "ahmed123") as JwtPayload
            if (!decoded) {
                throw new AppError("InValid payload ", 400)
            }
            const user = await new UserRepository().findOne({
                filter: {
                    _id: decoded.id
                }
            })
            if (!user) {
                throw new AppError("User not found", 400)
            }
            req.user = user
            req.decoded = decoded

            break;
        case "Basic":
            const data = Buffer.from(token, "base64").toString()
            const [email, password] = data.split(":")
            const userExist = await new UserRepository().findOne({
                filter: {
                    email
                } as any
            })
            if (!userExist) {
                throw new AppError("User not found", 400)
            }
            req.user = userExist
            break;
        default:
          break
          }
          next()
        }

export const authentication_gql = async (authorization: string) => {
  const [prefix, token] = authorization?.split(" ") as string[];

  if (!token) {
    throw new AppError("token not exist");
  }

  switch (prefix) {
    // case "Basic":
    //   const data = Buffer.from(token, "base64").toString()
    //   const [email, password] = data.split(":")
    //   // find db ==user
    //   // check password
    //   // req.user=user
    //   // next()
    //   break;
    case "Bearer":
      const decoded = jwt.verify(token, "ahmed123") as JwtPayload;
      if (!decoded || !decoded.id) {
        throw new AppError("InValid payload ", 400);
      }
      const user = await new UserRepository().findOne({
        filter: {
          _id: decoded.id,
        },
      });

      if (!user) {
        throw new AppError("User not found", 404);
      }
      return { user, decoded };
      break;

    default:
  }
};