"use client";
import {
  ICounter,
  ICreateCounterRequest,
  IUpdateCounterRequest,
} from "@/interfaces/services/counter.interface";
import React, { useState } from "react";
import Button from "../atoms/Button";
import Card from "../atoms/Card";
import CounterCard from "../molecules/CounterCard";
import CounterForm from "../molecules/CounterForm";
import {
  useGetAllCounters,
  useCreateCounter,
  useUpdateCounter,
  useDeleteCounter,
} from "@/services/counter/wrapper.service";

interface CounterManagerProps {
  className?: string;
}

const CounterManager: React.FC<CounterManagerProps> = ({ className }) => {
  const [isAddingCounter, setIsAddingCounter] = useState(false);
  const [editingCounter, setEditingCounter] = useState<ICounter | null>(null);
  const [selectedCounter, setSelectedCounter] = useState<ICounter | null>(null);
  const [includeInactive, setIncludeInactive] = useState(false);

  // API hooks
  const { data: countersResponse, isLoading: isLoadingCounters } =
    useGetAllCounters(includeInactive);
  const createCounterMutation = useCreateCounter();
  const updateCounterMutation = useUpdateCounter();
  const deleteCounterMutation = useDeleteCounter();

  const counters = countersResponse?.data || [];
  const isLoading =
    isLoadingCounters ||
    createCounterMutation.isPending ||
    updateCounterMutation.isPending ||
    deleteCounterMutation.isPending;

  const handleSubmit = (
    data: ICreateCounterRequest | IUpdateCounterRequest
  ) => {
    if (editingCounter && "id" in data) {
      updateCounterMutation.mutate(
        { id: editingCounter.id, data },
        {
          onSuccess: () => {
            setIsAddingCounter(false);
            setEditingCounter(null);
            setSelectedCounter(null);
          },
        }
      );
    } else {
      createCounterMutation.mutate(data as ICreateCounterRequest, {
        onSuccess: () => {
          setIsAddingCounter(false);
        },
      });
    }
  };

  const handleCounterClick = (counter: ICounter) => {
    setSelectedCounter(counter);
  };

  const handleEditCounter = () => {
    if (selectedCounter) {
      setEditingCounter(selectedCounter);
      setIsAddingCounter(false);
    }
  };

  const handleDeleteCounter = () => {
    if (
      selectedCounter &&
      window.confirm("Apakah Anda yakin ingin menghapus counter ini?")
    ) {
      deleteCounterMutation.mutate(selectedCounter.id, {
        onSuccess: () => {
          setSelectedCounter(null);
        },
      });
    }
  };

  const handleCancel = () => {
    setIsAddingCounter(false);
    setEditingCounter(null);
  };

  return (
    <div className={className}>
      <Card className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Manajemen Counter
            </h2>
            <p className="text-gray-600 mt-1">Kelola counter/loket pelayanan</p>
          </div>
          {!isAddingCounter && !editingCounter && (
            <div className="flex gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={includeInactive}
                  onChange={(e) => setIncludeInactive(e.target.checked)}
                  className="rounded"
                />
                Tampilkan counter non-aktif
              </label>
              <Button
                onClick={() => setIsAddingCounter(true)}
                leftIcon={
                  <span className="material-symbols-outlined">add</span>
                }
                disabled={isLoading}
              >
                Tambah Counter
              </Button>
            </div>
          )}
        </div>
      </Card>

      {isAddingCounter || editingCounter ? (
        <Card>
          <h3 className="text-lg font-semibold mb-4">
            {editingCounter ? "Edit Counter" : "Tambah Counter Baru"}
          </h3>
          <CounterForm
            counter={editingCounter || undefined}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            isEditMode={!!editingCounter}
          />
          <div className="flex justify-end mt-4">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
            >
              Batal
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {selectedCounter && (
            <div className="flex gap-2 mb-4">
              <Button
                variant="outline"
                onClick={handleEditCounter}
                leftIcon={
                  <span className="material-symbols-outlined">edit</span>
                }
              >
                Edit
              </Button>
              <Button
                variant="danger"
                onClick={handleDeleteCounter}
                isLoading={deleteCounterMutation.isPending}
                disabled={isLoading}
                leftIcon={
                  <span className="material-symbols-outlined">delete</span>
                }
              >
                Hapus
              </Button>
            </div>
          )}

          {isLoadingCounters ? (
            <Card variant="outline" className="text-center py-8">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">
                  Memuat data counter...
                </span>
              </div>
            </Card>
          ) : counters.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {counters.map((counter) => (
                <CounterCard
                  key={counter.id}
                  counter={counter}
                  isSelected={selectedCounter?.id === counter.id}
                  onClick={handleCounterClick}
                />
              ))}
            </div>
          ) : (
            <Card variant="outline" className="text-center py-8 text-gray-500">
              {includeInactive
                ? "Belum ada counter. Klik 'Tambah Counter' untuk membuat counter baru."
                : "Belum ada counter aktif. Centang 'Tampilkan counter non-aktif' untuk melihat semua counter."}
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default CounterManager;
