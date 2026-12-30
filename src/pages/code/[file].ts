import type { APIRoute } from 'astro';
import { archive, downloads } from '../../states';

export const getStaticPaths = () => downloads().map(({ page, files }) => ({ params: { file: `code-${page}.tar.gz` }, props: { files } }));
export const GET: APIRoute = ({ props }) => new Response(new Uint8Array(archive(props.files)), { headers: { 'content-type': 'application/gzip' } });
