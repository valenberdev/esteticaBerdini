import { useCallback, useEffect, useState } from "react";
import type { Block } from "../types";
import { describeBlock } from "./agenda";
import { deleteBlock, listUpcomingBlocks } from "./api";
import BlockForm from "./BlockForm";

export default function BlocksPage() {
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listUpcomingBlocks()
      .then((list) => {
        setBlocks(list);
        setError(null);
      })
      .catch(() => setError("No pudimos cargar los bloqueos."));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: number) => {
    try {
      await deleteBlock(id);
      setConfirmingId(null);
      load();
    } catch {
      setError("No se pudo quitar el bloqueo. Probá de nuevo.");
    }
  };

  return (
    <>
      <h1>Bloqueos</h1>
      <p className="note">
        Los días y horarios bloqueados no se ofrecen a las clientas.
      </p>
      <BlockForm onCreated={load} />

      <h2>Próximos</h2>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {blocks?.length === 0 && (
        <p className="note">No tenés bloqueos próximos.</p>
      )}
      <ul className="agenda-list block-list">
        {blocks?.map((block) => (
          <li key={block.id} className="agenda-block block-row">
            <span>{describeBlock(block)}</span>
            {confirmingId === block.id ? (
              <span className="block-actions">
                <button
                  type="button"
                  className="link-button link-danger"
                  onClick={() => remove(block.id)}
                >
                  Sí, quitar
                </button>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setConfirmingId(null)}
                >
                  No
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="link-button"
                onClick={() => setConfirmingId(block.id)}
              >
                Quitar
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
