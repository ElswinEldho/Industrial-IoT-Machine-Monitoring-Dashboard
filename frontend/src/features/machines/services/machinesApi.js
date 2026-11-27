import { baseApi } from '@/services/api/baseApi';

export const machinesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMachines: builder.query({
      query: (params = {}) => {
        const search = new URLSearchParams();
        if (params?.floorId) search.set('floorId', params.floorId);
        if (params?.status) search.set('status', params.status);
        const qs = search.toString();
        return qs ? `/machines?${qs}` : '/machines';
      },
      transformResponse: (response) => response?.data ?? [],
      providesTags: (result = []) => [
        { type: 'Machines', id: 'LIST' },
        ...result.map((m) => ({ type: 'Machines', id: m.id })),
      ],
    }),
    getMachineById: builder.query({
      query: (id) => `/machines/${id}`,
      transformResponse: (response) => response?.data ?? null,
      providesTags: (_result, _error, id) => [{ type: 'Machines', id }],
    }),
    createMachine: builder.mutation({
      query: (body) => ({
        url: '/machines',
        method: 'POST',
        body,
      }),
      transformResponse: (response) => response?.data ?? null,
      invalidatesTags: [
        { type: 'Machines', id: 'LIST' },
        { type: 'Floors', id: 'LIST' },
      ],
    }),
    updateMachine: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/machines/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response) => response?.data ?? null,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Machines', id: 'LIST' },
        { type: 'Machines', id },
        { type: 'Floors', id: 'LIST' },
      ],
    }),
    updateMachineStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/machines/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: (response) => response?.data ?? null,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Machines', id: 'LIST' },
        { type: 'Machines', id },
        { type: 'Floors', id: 'LIST' },
      ],
    }),
    acknowledgeMachineFault: builder.mutation({
      query: (id) => ({
        url: `/machines/${id}/acknowledge`,
        method: 'PATCH',
      }),
      transformResponse: (response) => response?.data ?? null,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Machines', id: 'LIST' },
        { type: 'Machines', id },
        { type: 'Floors', id: 'LIST' },
      ],
    }),
    deleteMachine: builder.mutation({
      query: (id) => ({
        url: `/machines/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Machines', id: 'LIST' },
        { type: 'Machines', id },
        { type: 'Floors', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetMachinesQuery,
  useGetMachineByIdQuery,
  useCreateMachineMutation,
  useUpdateMachineMutation,
  useUpdateMachineStatusMutation,
  useAcknowledgeMachineFaultMutation,
  useDeleteMachineMutation,
} = machinesApi;
