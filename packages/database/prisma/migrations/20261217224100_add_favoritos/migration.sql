-- CreateTable
CREATE TABLE "favoritos" (
    "id" UUID NOT NULL,
    "clienteId" UUID NOT NULL,
    "productoId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favoritos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "favoritos_clienteId_idx" ON "favoritos"("clienteId");

-- CreateIndex
CREATE INDEX "favoritos_productoId_idx" ON "favoritos"("productoId");

-- CreateIndex
CREATE UNIQUE INDEX "favoritos_clienteId_productoId_key" ON "favoritos"("clienteId", "productoId");

-- AddForeignKey
ALTER TABLE "favoritos" ADD CONSTRAINT "favoritos_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favoritos" ADD CONSTRAINT "favoritos_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "productos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
