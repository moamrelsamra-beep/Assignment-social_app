import { GraphQLList } from "graphql";
import { validation_gql } from "../../../common/middleware/validation.js";
import { users } from "../../graphql/graphql.fields.js";
import authService from "../auth.service.js";
import { getUserSchema } from "../auth.validation.js";
import { CreateUserArgs, GetUserArgs } from "./auth.args.js";
import { userType } from "./auth.type.js";
import { authentication_gql } from "../../../common/middleware/authentication.js";



class AuthFields {
  constructor() {}

  query = () => {
    return {
      getUser: {
        type: userType,
        args: GetUserArgs,
        resolve: async (parent: any, args: any, context: any) => {

          await validation_gql(getUserSchema, args);
              const result = await authentication_gql(args.authorization) as any
              return result.user;
        },
      },
      getUsers: {
        type: new GraphQLList(userType),
        resolve: async (parent: any, args: any) => {
          return authService.getUsers(args);
        },
      },
    };
  };

  mutation = () => {
    return {
      createUser: {
        type: userType,
        args: CreateUserArgs,
        resolve: async (parent: any, args: any, context: any) => {
          return authService.createUser(args, users);
        },
      },
    };
  };
}

export default new AuthFields();