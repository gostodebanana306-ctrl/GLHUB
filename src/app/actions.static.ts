// Versão das ações para o site estático (GitHub Pages): não há servidor para gravar,
// então cada ação só explica como editar. Os tipos vêm de actions.ts, para as duas ficarem em sincronia.
import type * as A from './actions'

const readOnly = async () => ({
  ok: false as const,
  error: 'Esta é a versão publicada (somente leitura). Para editar, peça ao Claude ou altere os arquivos no GitHub.',
})

export const setIdentity = readOnly as unknown as typeof A.setIdentity
export const unlock = readOnly as unknown as typeof A.unlock
export const createProjectAction = readOnly as unknown as typeof A.createProjectAction
export const updateProject = readOnly as unknown as typeof A.updateProject
export const saveBody = readOnly as unknown as typeof A.saveBody
export const archiveProjectAction = readOnly as unknown as typeof A.archiveProjectAction
export const addPhase = readOnly as unknown as typeof A.addPhase
export const updatePhase = readOnly as unknown as typeof A.updatePhase
export const deletePhase = readOnly as unknown as typeof A.deletePhase
export const movePhase = readOnly as unknown as typeof A.movePhase
export const addTask = readOnly as unknown as typeof A.addTask
export const updateTask = readOnly as unknown as typeof A.updateTask
export const deleteTask = readOnly as unknown as typeof A.deleteTask
export const saveObjectives = readOnly as unknown as typeof A.saveObjectives
export const saveRisks = readOnly as unknown as typeof A.saveRisks
export const saveDocAction = readOnly as unknown as typeof A.saveDocAction
export const deleteDocAction = readOnly as unknown as typeof A.deleteDocAction
export const uploadFiles = readOnly as unknown as typeof A.uploadFiles
export const deleteFileAction = readOnly as unknown as typeof A.deleteFileAction
export const addComment = readOnly as unknown as typeof A.addComment
export const saveMemoryAction = readOnly as unknown as typeof A.saveMemoryAction
export const saveStrategyAction = readOnly as unknown as typeof A.saveStrategyAction
export const saveMembers = readOnly as unknown as typeof A.saveMembers
export const saveHubInfo = readOnly as unknown as typeof A.saveHubInfo
