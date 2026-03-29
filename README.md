# PDF Chatbot - RAG con LangChain y HuggingFace

Chatbot que permite subir un archivo PDF y hacerle preguntas sobre su contenido. Utiliza la técnica **RAG (Retrieval Augmented Generation)** para buscar información relevante en el documento y generar respuestas precisas.

Proyecto basado en el laboratorio "Build a Chatbot for Your Data" del curso de IBM en Coursera, adaptado para ejecutarse completamente en local usando HuggingFace en lugar de IBM WatsonX.

## Cómo funciona

```
PDF → [PyPDFLoader] → páginas → [TextSplitter] → chunks de texto
                                                        ↓
                                              [Embeddings local] → vectores
                                                        ↓
                                                    [ChromaDB] ← almacena vectores
                                                        ↓
Tu pregunta → [Embedding] → búsqueda en ChromaDB → chunks relevantes + pregunta → [Llama 3.1] → respuesta
```

1. Subes un PDF
2. El sistema lo divide en fragmentos (chunks) de 1024 caracteres
3. Cada chunk se convierte en un vector numérico (embedding) usando `sentence-transformers` de forma local
4. Los vectores se almacenan en ChromaDB (base de datos vectorial en memoria)
5. Cuando haces una pregunta, se buscan los chunks más relevantes y se envían junto con tu pregunta al modelo Llama 3.1 8B de Meta (via HuggingFace API) para generar la respuesta

## Tecnologías

| Tecnología | Uso |
|---|---|
| **Flask** | Servidor web (backend) |
| **LangChain** | Orquestación RAG (conecta embeddings, vector store y LLM) |
| **HuggingFace API** | Modelo de lenguaje Llama 3.1 8B Instruct (corre en la nube de HF, gratis) |
| **sentence-transformers** | Modelo de embeddings `all-MiniLM-L6-v2` (corre local) |
| **ChromaDB** | Base de datos vectorial en memoria |
| **PyPDF** | Lectura de archivos PDF |
| **HTML/CSS/JS** | Frontend del chatbot |

## Estructura del proyecto

```
chatbot-for-your-data/
├── worker.py            # Lógica RAG: inicializa LLM, procesa PDFs, responde preguntas
├── server.py            # Servidor Flask: rutas HTTP que conectan frontend con worker
├── templates/
│   └── index.html       # Interfaz del chatbot
├── static/
│   ├── script.js        # Interactividad: envío de mensajes, subida de PDF, modo oscuro
│   └── style.css        # Estilos visuales
├── requirements.txt     # Dependencias Python
├── Dockerfile           # Para ejecución en contenedor Docker
├── .env                 # Token de HuggingFace (no incluido, debes crearlo)
└── lab-instructions.md  # Instrucciones originales del laboratorio de Coursera
```

## Requisitos previos

- **Python 3.11** (versiones 3.12+ pueden tener problemas de compatibilidad con `tokenizers`)
- **Cuenta en HuggingFace** (gratuita): https://huggingface.co/

## Ejecución en local

### 1. Clonar el repositorio

```bash
git clone https://github.com/luismiguel010/chatbot-for-your-data.git
cd chatbot-for-your-data
```

### 2. Crear entorno virtual con Python 3.11

```bash
python3.11 -m venv venv
source venv/bin/activate        # Linux/Mac
# venv\Scripts\activate         # Windows
```

### 3. Instalar dependencias

```bash
pip install -r requirements.txt
```

La primera instalación tarda varios minutos (PyTorch es pesado).

### 4. Configurar token de HuggingFace

Crea una cuenta en https://huggingface.co/ si no tienes una. Luego:

1. Ve a **Settings** > **Access Tokens** > **New Token**
2. Selecciona permisos de lectura y copia el token
3. Crea el archivo `.env` en la raíz del proyecto:

```bash
echo "HUGGINGFACEHUB_API_TOKEN=hf_tu_token_aqui" > .env
```

### 5. Ejecutar la aplicación

```bash
python server.py
```

La primera ejecución descarga el modelo de embeddings (~80MB). Espera a ver:

```
INFO:worker:LLM and embeddings initialized successfully.
* Running on http://0.0.0.0:8000
```

### 6. Abrir en el navegador

Ve a http://127.0.0.1:8000

1. Sube un archivo PDF
2. Espera a que se procese
3. Haz preguntas sobre su contenido

## Ejecución con Docker (opcional)

```bash
docker build -t chatbot-for-your-data .
docker run -p 8000:8000 --env-file .env chatbot-for-your-data
```

Abre http://127.0.0.1:8000 en tu navegador.

## Notas

- El modelo de embeddings (`all-MiniLM-L6-v2`) corre 100% local en tu CPU
- El LLM (`Llama 3.1 8B`) corre en los servidores de HuggingFace via su API gratuita, por lo que necesitas conexión a internet
- La base vectorial ChromaDB se mantiene en memoria; si reinicias el servidor, necesitas volver a subir el PDF
