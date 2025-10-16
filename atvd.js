const express = require('express');
const app = express();
const port = 3002;

app.use(express.json());

let musicas = [
  { id: 1, titulo: "Best Part", autor: "Daniel Caesar", duracao: 3 },
  { id: 2, titulo: "Get You", autor: "Daniel Caesar", duracao: 4 },
  { id: 3, titulo: "Yellow", autor: "Coldplay", duracao: 3 },
  { id: 4, titulo: "Bohemian Rhapsody", autor: "Queen", duracao: 5 },
  { id: 5, titulo: "Blinding Lights", autor: "The Weeknd", duracao: 6 }
];

let nextId = 6;

// Listar todas as músicas
app.get('/musicas', (req, res) => {
  res.json(musicas);
});

// Retornar música específica por id
app.get('/musicas/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const musica = musicas.find(m => m.id === id);
  if (!musica) {
    return res.status(404).json({ erro: 'Música não encontrada' });
  }
  res.json(musica);
});

// Criar nova música
app.post('/musicas', (req, res) => {
  const { titulo, autor, duracao } = req.body;

  if (!titulo || !autor || !duracao) {
    return res.status(400).json({ erro: 'titulo, autor e duracao são obrigatórios' });
  }

  const novamusica = { id: nextId++, titulo, autor, duracao: parseFloat(duracao) };
  musicas.push(novamusica);
  res.status(201).json(novamusica);
});

// Atualizar música pelo id
app.put('/musicas/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const musica = musicas.find(m => m.id === id);

  if (!musica) {
    return res.status(404).json({ erro: 'Música não encontrada' });
  }

  const { titulo, autor, duracao } = req.body;

  if (titulo) {
    musica.titulo = titulo;
  }
  if (autor) {
    musica.autor = autor;
  }
  if (duracao) {
    musica.duracao = parseFloat(duracao);
  }

  res.json(musica);
});

// Deletar música pelo id
app.delete('/musicas/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = musicas.findIndex(m => m.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Música não encontrada' });
  }

  const musicaDeletada = musicas.splice(index, 1);
  res.json(musicaDeletada[0]);
});

// Rota para filtrar músicas por duração máxima (exemplo de filtro)
app.get('/musicas/filtro/duracao/:max', (req, res) => {
  const max = parseFloat(req.params.max);
  if (isNaN(max) || max <= 0) {
    return res.status(400).json({ erro: 'Duração máxima inválida' });
  }
  const filtradas = musicas.filter(m => m.duracao <= max);
  res.json({ quantidade: filtradas.length, musicas: filtradas });
});

// Retornar a quantidade total de músicas
app.get('/musicas/quantidade', (req, res) => {
  res.json({ quantidade: musicas.length });
});

// Retornar a primeira música cadastrada
app.get('/musicas/primeira', (req, res) => {
  if (musicas.length === 0) return res.status(404).json({ erro: 'Nenhuma música cadastrada' });
  res.json(musicas[0]);
});

// Retornar a última música cadastrada
app.get('/musicas/ultima', (req, res) => {
  if (musicas.length === 0) return res.status(404).json({ erro: 'Nenhuma música cadastrada' });
  res.json(musicas[musicas.length - 1]);
});

// Cadastrar várias músicas de uma vez
app.post('/musicas/multiplas', (req, res) => {
  const novasMusicas = req.body;
  if (!Array.isArray(novasMusicas)) {
    return res.status(400).json({ erro: 'Deve enviar um array de músicas' });
  }
  if (novasMusicas.length === 0) {
    return res.status(400).json({ erro: 'Array de músicas vazio' });
  }

  const adicionadas = [];
  const invalidas = [];

  novasMusicas.forEach((musica, i) => {
    if (musica.titulo && musica.autor && musica.duracao) {
      const novaMusica = {
        id: nextId++,
        titulo: musica.titulo,
        autor: musica.autor,
        duracao: parseFloat(musica.duracao)
      };
      musicas.push(novaMusica);
      adicionadas.push(novaMusica);
    } else {
      invalidas.push({ indice: i, musica });
    }
  });

  res.status(201).json({
    mensagem: `${adicionadas.length} músicas adicionadas`,
    adicionadas,
    invalidas: invalidas.length > 0 ? invalidas : undefined
  });
});

// Retornar dados estatísticos da lista de músicas
app.get('/musicas/estatisticas', (req, res) => {
  if (musicas.length === 0) {
    return res.json({ mensagem: 'Nenhuma música cadastrada para estatísticas' });
  }

  const somaDuracao = musicas.reduce((acc, m) => acc + m.duracao, 0);
  const mediaDuracao = somaDuracao / musicas.length;

  res.json({
    total: musicas.length,
    duracaoTotal: parseFloat(somaDuracao.toFixed(2)),
    mediaDuracao: parseFloat(mediaDuracao.toFixed(2))
  });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
