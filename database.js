/**
 * Gerenciamento de IndexedDB
 * Armazena orçamentos localmente no navegador
 */

const DB_NAME = "OrcamentosDB"
const DB_VERSION = 1
const STORE_NAME = "orcamentos"

class DatabaseManager {
  constructor() {
    this.db = null
  }

  // Inicializar banco de dados
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => {
        console.error("Erro ao abrir IndexedDB:", request.error)
        reject(request.error)
      }

      request.onsuccess = () => {
        this.db = request.result
        console.log("[v0] IndexedDB inicializado com sucesso")
        resolve(this.db)
      }

      request.onupgradeneeded = (event) => {
        const db = event.target.result

        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const objectStore = db.createObjectStore(STORE_NAME, {
            keyPath: "id",
            autoIncrement: true,
          })

          objectStore.createIndex("email", "email", { unique: false })
          objectStore.createIndex("respondido", "respondido", { unique: false })
          objectStore.createIndex("data", "data", { unique: false })

          console.log("[v0] Object store criado")
        }
      }
    })
  }

  // Adicionar orçamento
  async adicionar(orcamento) {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readwrite")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.add({
        ...orcamento,
        data: new Date(orcamento.data || Date.now()).toISOString(),
      })

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        console.log("[v0] Orçamento adicionado com ID:", request.result)
        resolve(request.result)
      }
    })
  }

  // Listar todos
  async listarTodos() {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readonly")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.getAll()

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const dados = request.result.sort((a, b) => new Date(b.data) - new Date(a.data))
        console.log("[v0] Orçamentos listados:", dados.length)
        resolve(dados)
      }
    })
  }

  // Obter um específico
  async obterPorId(id) {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readonly")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.get(id)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
  }

  // Atualizar
  async atualizar(id, dados) {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readwrite")
      const objectStore = transaction.objectStore(STORE_NAME)

      const request = objectStore.get(id)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const orcamento = request.result
        const updateRequest = objectStore.put({
          ...orcamento,
          ...dados,
        })

        updateRequest.onerror = () => reject(updateRequest.error)
        updateRequest.onsuccess = () => {
          console.log("[v0] Orçamento atualizado:", id)
          resolve(updateRequest.result)
        }
      }
    })
  }

  // Deletar
  async deletar(id) {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readwrite")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.delete(id)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        console.log("[v0] Orçamento deletado:", id)
        resolve()
      }
    })
  }

  // Limpar tudo
  async limparTudo() {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], "readwrite")
      const objectStore = transaction.objectStore(STORE_NAME)
      const request = objectStore.clear()

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        console.log("[v0] Banco de dados limpo")
        resolve()
      }
    })
  }
}

const dbManager = new DatabaseManager()
dbManager.init().catch((err) => console.error("[v0] Erro ao inicializar DB:", err))

// Exportar para uso com import (módulos ES6)
export { dbManager }
