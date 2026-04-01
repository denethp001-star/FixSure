import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";

export default function useRealtimeCollection(
  collectionName,
  filters = [],
  orderConfig = null
) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    try {
      const collectionRef = collection(db, collectionName);

      const queryParts = [];

      if (filters.length > 0) {
        filters.forEach((filterItem) => {
          if (
            Array.isArray(filterItem) &&
            filterItem.length === 3
          ) {
            queryParts.push(where(filterItem[0], filterItem[1], filterItem[2]));
          }
        });
      }

      if (
        orderConfig &&
        Array.isArray(orderConfig) &&
        orderConfig.length >= 1
      ) {
        queryParts.push(orderBy(orderConfig[0], orderConfig[1] || "asc"));
      }

      const finalQuery =
        queryParts.length > 0 ? query(collectionRef, ...queryParts) : collectionRef;

      const unsubscribe = onSnapshot(
        finalQuery,
        (snapshot) => {
          const items = snapshot.docs.map((docItem) => ({
            id: docItem.id,
            ...docItem.data(),
          }));

          setData(items);
          setLoading(false);
        },
        (err) => {
          console.error(`Realtime collection error (${collectionName}):`, err);
          setError(err.message || "Failed to load collection.");
          setData([]);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.error(`Realtime hook setup error (${collectionName}):`, err);
      setError(err.message || "Failed to create realtime listener.");
      setData([]);
      setLoading(false);
    }
  }, [collectionName, JSON.stringify(filters), JSON.stringify(orderConfig)]);

  return {
    data,
    loading,
    error,
  };
}