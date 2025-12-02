/**
 * API Fake - Simula um backend real
 * Conecta com DatabaseManager via IndexedDB
 */

import { dbManager } from "./database.js"

const salvarEObterOrcamentos = {
  /**
   * Salvar novo orçamento
   */
  salvar: async (dados) => {
    try {
      console.log("[v0] Salvando orçamento:", dados)
      const id = await dbManager.adicionar({
        nome: dados.nome || "",
        email: dados.email || "",
        telefone: dados.telefone || "",
        mensagem: dados.mensagem || "",
        respondido: dados.respondido || false,
        data: dados.data || new Date().toISOString(),
      })
      console.log("[v0] Orçamento salvo com ID:", id)
      return id
    } catch (erro) {
      console.error("[v0] Erro ao salvar:", erro)
      throw erro
    }
  },

  /**
   * Listar todos os orçamentos
   */
  listar: async () => {
    try {
      if (!dbManager.db) {
        await dbManager.init()
      }
      const dados = await dbManager.listarTodos()
      console.log("[v0] Total de orçamentos:", dados.length)
      return dados
    } catch (erro) {
      console.error("[v0] Erro ao listar:", erro)
      throw erro
    }
  },

  /**
   * Obter um orçamento específico
   */
  obter: async (id) => {
    try {
      const dado = await dbManager.obterPorId(id)
      return dado
    } catch (erro) {
      console.error("[v0] Erro ao obter:", erro)
      throw erro
    }
  },

  /**
   * Marcar como respondido
   */
  marcarRespondido: async (id) => {
    try {
      console.log("[v0] Marcando como respondido:", id)
      await dbManager.atualizar(id, { respondido: true })
      return true
    } catch (erro) {
      console.error("[v0] Erro ao marcar respondido:", erro)
      throw erro
    }
  },

  /**
   * Excluir orçamento
   */
  excluir: async (id) => {
    try {
      console.log("[v0] Deletando orçamento:", id)
      await dbManager.deletar(id)
      return true
    } catch (erro) {
      console.error("[v0] Erro ao excluir:", erro)
      throw erro
    }
  },

  /**
   * Limpar todos os orçamentos
   */
  limparTudo: async () => {
    try {
      if (confirm("Tem certeza que deseja limpar TODOS os dados?")) {
        await dbManager.limparTudo()
        console.log("[v0] Todos os dados foram limpos")
        return true
      }
    } catch (erro) {
      console.error("[v0] Erro ao limpar:", erro)
      throw erro
    }
  },

  /**
   * Exportar dados como JSON
   */
  exportar: async () => {
    try {
      const dados = await dbManager.listarTodos()
      const json = JSON.stringify(dados, null, 2)

      const blob = new Blob([json], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `orcamentos-${new Date().toISOString().slice(0, 10)}.json`
      link.click()

      console.log("[v0] Dados exportados")
      return true
    } catch (erro) {
      console.error("[v0] Erro ao exportar:", erro)
      throw erro
    }
  },

  /**
   * Importar dados de JSON
   */
  importar: async (arquivo) => {
    try {
      const texto = await arquivo.text()
      const dados = JSON.parse(texto)

      if (!Array.isArray(dados)) {
        throw new Error("Formato inválido. Deve ser um array JSON.")
      }

      await dbManager.limparTudo()
      for (const item of dados) {
        await dbManager.adicionar(item)
      }

      console.log("[v0] Dados importados:", dados.length)
      return true
    } catch (erro) {
      console.error("[v0] Erro ao importar:", erro)
      throw erro
    }
  },
}

export { salvarEObterOrcamentos }
