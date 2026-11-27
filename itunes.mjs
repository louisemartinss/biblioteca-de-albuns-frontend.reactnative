export async function searchSongs(term,{signal}={}) {
  const q=term?.trim();if(!q)return [];
  const url=`https://itunes.apple.com/search?entity=song&limit=12&country=BR&term=${encodeURIComponent(q)}`;
  const response=await fetch(url,{signal});
  if(!response.ok)throw new Error(`iTunes HTTP ${response.status}`);
  const json=await response.json();return Array.isArray(json.results)?json.results:[];
}
