import * as programRepository from '../repositories/programRepository.js';
import * as auditLogService from './auditLogService.js';

export class NotFoundError extends Error {
  constructor(message = 'Resource not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export async function listPrograms(filter) {
  try {
    return await programRepository.listPrograms(filter);
  } catch (error) {
    throw new Error(`Failed to list programs: ${error.message}`);
  }
}

export async function getProgram(id) {
  try {
    const program = await programRepository.getProgramById(id);
    if (!program) {
      throw new NotFoundError(`Program with id ${id} not found`);
    }
    return program;
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    throw new Error(`Failed to get program: ${error.message}`);
  }
}

export async function createProgram(data, userId) {
  try {
    const program = await programRepository.createProgram(data);
    await auditLogService.logAction(userId, 'CREATE', 'Program', program.id);
    return program;
  } catch (error) {
    throw new Error(`Failed to create program: ${error.message}`);
  }
}

export async function updateProgram(id, data, userId) {
  try {
    const existing = await programRepository.getProgramById(id);
    if (!existing) {
      throw new NotFoundError(`Program with id ${id} not found`);
    }
    const updated = await programRepository.updateProgram(id, data);
    await auditLogService.logAction(userId, 'UPDATE', 'Program', id);
    return updated;
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    throw new Error(`Failed to update program: ${error.message}`);
  }
}

export async function archiveProgram(id, userId) {
  try {
    const archived = await programRepository.archiveProgram(id);
    if (!archived) {
      throw new NotFoundError(`Program with id ${id} not found`);
    }
    await auditLogService.logAction(userId, 'ARCHIVE', 'Program', id);
    return archived;
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    throw new Error(`Failed to archive program: ${error.message}`);
  }
}
