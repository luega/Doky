import { GraphQLClient } from "graphql-request";

const url = new URL(`${import.meta.env.API_PREFIX}/graphql`, window.location.origin);
export const graphqlClient = new GraphQLClient(url.href);
