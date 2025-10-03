"use client";
import { ICounter } from "@/interfaces/services/counter.interface";
import { IQueue } from "@/interfaces/services/queue.interface";
import React, { useState, useEffect } from "react";
import Button from "../atoms/Button";
import Card from "../atoms/Card";
import Select from "../atoms/Select";
import CurrentQueueDisplay from "../molecules/CurrentQueueDisplay";
import {
  useGetAllCounters,
  useGetCounterById,
} from "@/services/counter/wrapper.service";
import {
  useGetCurrentQueues,
  useNextQueue,
  useSkipQueue,
} from "@/services/queue/wrapper.service";
import { useCounterAppStore } from "@/stores/global-states/counter/counter-app.store";

interface CounterOperatorProps {
  className?: string;
}

const CounterOperator: React.FC<CounterOperatorProps> = ({ className }) => {
  const [selectedCounterId, setSelectedCounterId] = useState<string>("");

  // Store
  const { selectedCounter, setSelectedCounter, currentQueue, setCurrentQueue } =
    useCounterAppStore();

  // API hooks
  const { data: countersResponse, isLoading: isLoadingCounters } =
    useGetAllCounters(false);
  const { data: counterDetailResponse, isLoading: isLoadingCounterDetail } =
    useGetCounterById(selectedCounterId ? parseInt(selectedCounterId) : 0);
  const { data: currentQueuesResponse, isLoading: isLoadingQueues } =
    useGetCurrentQueues();
  const nextQueueMutation = useNextQueue();
  const skipQueueMutation = useSkipQueue();

  const activeCounters = countersResponse?.data || [];

  // Update selected counter when ID changes
  useEffect(() => {
    if (counterDetailResponse?.data && selectedCounterId) {
      setSelectedCounter(counterDetailResponse.data);
    } else {
      setSelectedCounter(null);
    }
  }, [counterDetailResponse, selectedCounterId, setSelectedCounter]);

  // Update current queue when data changes
  useEffect(() => {
    if (currentQueuesResponse?.data && selectedCounterId) {
      const counterId = parseInt(selectedCounterId);
      const currentQueueForCounter = currentQueuesResponse.data.find(
        (queue) => queue.counterId === counterId
      );
      setCurrentQueue(currentQueueForCounter || null);
    } else {
      setCurrentQueue(null);
    }
  }, [currentQueuesResponse, selectedCounterId, setCurrentQueue]);

  const handleCounterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCounterId(e.target.value);
  };

  const handleNextQueue = () => {
    if (selectedCounterId) {
      nextQueueMutation.mutate(
        { counterId: parseInt(selectedCounterId) },
        {
          onSuccess: () => {
            // The queue data will be refetched automatically
          },
        }
      );
    }
  };

  const handleSkipQueue = () => {
    if (currentQueue) {
      skipQueueMutation.mutate(
        { queueId: currentQueue.id },
        {
          onSuccess: () => {
            // The queue data will be refetched automatically
          },
        }
      );
    }
  };

  return (
    <div className={className}>
      <Card className="mb-6">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
          OPERATOR COUNTER
        </h2>
        <p className="text-center text-gray-600 mb-6">
          Panel untuk operator counter melayani antrian pengunjung
        </p>

        <Select
          label="Pilih Counter"
          fullWidth
          options={[
            { value: "", label: "Pilih Counter", disabled: true },
            ...activeCounters.map((counter) => ({
              value: counter.id.toString(),
              label: counter.name,
              disabled: false,
            })),
          ]}
          value={selectedCounterId}
          onChange={handleCounterChange}
          disabled={isLoadingCounters}
        />
      </Card>

      {selectedCounter ? (
        <div className="space-y-6">
          <CurrentQueueDisplay
            counterName={selectedCounter.name}
            queueNumber={currentQueue?.number || 0}
            status={currentQueue?.status || "WAITING"}
          />

          <div className="flex gap-4">
            <Button
              fullWidth
              leftIcon={
                <span className="material-symbols-outlined">arrow_forward</span>
              }
              onClick={handleNextQueue}
              isLoading={nextQueueMutation.isPending}
              disabled={!selectedCounterId || nextQueueMutation.isPending}
            >
              Panggil Antrian Berikutnya
            </Button>

            {currentQueue && currentQueue.status === "CALLED" && (
              <Button
                fullWidth
                variant="danger"
                leftIcon={
                  <span className="material-symbols-outlined">skip_next</span>
                }
                onClick={handleSkipQueue}
                isLoading={skipQueueMutation.isPending}
                disabled={!currentQueue || skipQueueMutation.isPending}
              >
                Lewati Antrian
              </Button>
            )}
          </div>
        </div>
      ) : (
        <Card variant="outline" className="text-center py-8 text-gray-500">
          {isLoadingCounters ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2">Memuat data counter...</span>
            </div>
          ) : activeCounters.length === 0 ? (
            "Tidak ada counter aktif yang tersedia"
          ) : (
            "Silahkan pilih counter untuk mulai melayani antrian"
          )}
        </Card>
      )}
    </div>
  );
};

export default CounterOperator;
