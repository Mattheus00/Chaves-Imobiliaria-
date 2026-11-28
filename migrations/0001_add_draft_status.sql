-- Adiciona o status 'draft' (Rascunho) ao domínio da aplicação.
-- A coluna `properties.status` já é TEXT sem CHECK no SQLite/D1;
-- esta migration documenta a mudança de contrato.
-- Nenhum dado existente precisa ser migrado.
SELECT 1;
