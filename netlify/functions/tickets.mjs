import { fetchTicketData } from '../../api/tickets.js';

export default async (request) => {
  if (request.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const data = await fetchTicketData();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=0, s-maxage=30',
      },
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return new Response(JSON.stringify({ error: error.message }), {
      status: statusCode,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
