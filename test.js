const START_GG_KEY="fc01c32ff75f2f69c39f704908f0670c"
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const startggURL = "https://api.start.gg/gql/alpha"
const getEventId = async (tournamentName, eventName) => {
  const eventSlug = `tournament/${tournamentName}/event/${eventName}`;
  let eventId;
  await fetch(startggURL, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                'Accept': 'application/json',
                Authorization: 'Bearer ' + START_GG_KEY
            },
            body: JSON.stringify({
                query: "query EventQuery($slug:String) {event(slug: $slug) {id name}}",
                variables: {
                    slug: eventSlug
                },
            })
        }).then(r => r.json())
        .then(data => {
            console.log(data.data);
            eventId = data.data.event.id
        })
  return eventId;
}
const getCompletedMatches = async (eventId) => {
  await fetch('https://api.start.gg/gql/alpha', {
            method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    'Accept': 'application/json',
                    Authorization: 'Bearer ' + START_GG_KEY
                },
                body: JSON.stringify({
                    query: `query EventSets($eventId: ID!, $page: Int!, $perPage: Int!) {
  event(id: $eventId) {
    id
    name
    sets(
      page: $page
      perPage: $perPage
      sortType: STANDARD
    ) {
      pageInfo {
        total
      }
      nodes {
        id
        wPlacement
        lPlacement
        winnerId
        slots {
          id
          entrant {
            id
            name
          }
        }
      }
    }
  }
},
                    `,
                    variables: {
                        eventId: eventId,
                        page: 1,
                        perPage: 5
                    },
       })
   }).then(r => r.json())
   .then(data => {
            // console.log(data.data);
            var nodes = data.data.event.sets.nodes
            for (var i = 0; i < nodes.length; i++) {
              console.log(nodes[i]);
              console.log(nodes[i].slots[0].entrant.name + " VS " + nodes[i].slots[1].entrant.name);
            }
            
   });
}
// getEventId('sconefest-spring-2025-9', 'melee-singles');
var matches = getCompletedMatches(1331560)