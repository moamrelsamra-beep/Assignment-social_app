import { GraphQLInt, GraphQLNonNull, GraphQLString } from "graphql";
import { GenderEnum } from "./auth.type";
import { users } from "../../graphql/graphql.fields.js";

export const GetUserArgs = {
  id: { type: new GraphQLNonNull(GraphQLInt) },
};

export const CreateUserArgs = {
  id: { type: new GraphQLNonNull(GraphQLInt) },
  age: { type: new GraphQLNonNull(GraphQLInt) },
  name: { type: new GraphQLNonNull(GraphQLString) },
  gender: { type: new GraphQLNonNull(GenderEnum) },
  resolve: (parent: any, args: any) => {
    const existingUser = users.find((user: any) => user.id === args.id);

    if (existingUser) {
      throw new Error(`User with ID ${args.id} already exists.`);
    }

    users.push(args);
    return users;
  },
};
