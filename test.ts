const { graphql, buildSchema } = require('graphql');

// Define the schema
const schema = buildSchema(`
  type Query {
    hello: String
  }
`);

// Define the resolver
const resolvers = {
  hello: () => 'Hello, world!'
};

// Execute the query
const query = '{ hello }';

graphql(schema, query, resolvers)
  .then(response => {
    console.log(response);
  })
  .catch(error => {
    console.error(error);
  });