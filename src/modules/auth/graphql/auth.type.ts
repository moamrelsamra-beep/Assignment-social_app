import { GraphQLEnumType, GraphQLInt, GraphQLObjectType, GraphQLString } from "graphql";

export const GenderEnum = new GraphQLEnumType({
    name: "Gender",
    values: {
      MALE: { value: "MALE" },
      FEMALE: { value: "FEMALE" },
    },
  });

export const userType = new GraphQLObjectType({
    name: "user",
    fields: {
      id: { type: GraphQLString },
      name: { type: GraphQLString },
      age: { type: GraphQLInt },
      gender: { type: GraphQLString },
    },
  });