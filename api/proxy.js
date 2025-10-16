// api/proxy.js

// Esta função permite que o nosso servidor seja acessado de qualquer origem (CORS)
const allowCors = fn => async (req, res) => {
  res.setHeader('Access-Control-Allow-Credentials', true)
  res.setHeader('Access-Control-Allow-Origin', '*') // Permite acesso de qualquer site
  res.setHeader('Access-Control-Allow-Methods', 'GET')
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, content-type, Authorization')
  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }
  return await fn(req, res)
}

// A função principal do nosso proxy
const handler = async (req, res) => {
  // Pega a URL da imagem que queremos buscar, que será passada como um parâmetro "url"
  const imageUrl = req.query.url;

  if (!imageUrl) {
    return res.status(400).send('Parâmetro "url" da imagem não encontrado.');
  }

  try {
    // Busca a imagem na URL original
    const imageResponse = await fetch(imageUrl);

    // Se a busca falhar, retorna um erro
    if (!imageResponse.ok) {
      throw new Error(`Falha ao buscar a imagem: ${imageResponse.statusText}`);
    }

    // Pega os dados da imagem como um ArrayBuffer
    const imageBuffer = await imageResponse.arrayBuffer();
    
    // Define o tipo de conteúdo da resposta (ex: image/jpeg, image/png)
    res.setHeader('Content-Type', imageResponse.headers.get('content-type'));
    
    // Envia a imagem de volta para o nosso site
    res.status(200).send(Buffer.from(imageBuffer));

  } catch (error) {
    console.error('Erro no proxy:', error);
    res.status(500).send(`Erro ao processar a imagem: ${error.message}`);
  }
}

// Exporta a nossa função, aplicando as permissões de CORS
export default allowCors(handler);
