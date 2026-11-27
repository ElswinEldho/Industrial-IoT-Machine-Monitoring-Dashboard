import { baseApi } from '@/services/api/baseApi';

export const machinesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMachines: builder.query({
      query: () => '/machines',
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
      ],
    }),
  }),
});

export const {
  useGetMachinesQuery,
  useGetMachineByIdQuery,
  useUpdateMachineStatusMutation,
} = machinesApi;
