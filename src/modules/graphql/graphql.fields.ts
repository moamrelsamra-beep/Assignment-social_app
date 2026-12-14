
import {  GraphQLSchema, GraphQLObjectType,} from "graphql";
import authFields from "../auth/graphql/auth.fields.js";



export const users = [
    { id: 1, name: "Ahmed", age: 25, gender: "male" },
    { id: 2, name: "Sara", age: 22, gender: "female" },
  ];

  

  export const schema_gql = new GraphQLSchema({
    query: new GraphQLObjectType({
      name: "query",
      fields: {
        ...authFields.query(),
            } as any,
    }),

    mutation: new GraphQLObjectType({
      name: "mutation",
      fields: {
        ...authFields.mutation(),
      } as any,
    }),
  });
