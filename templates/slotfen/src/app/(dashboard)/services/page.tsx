import { ServiceCreateForm, ServiceUpdateForm } from '@/components/booking/booking-admin-actions';
import { listServices } from '@/lib/booking/service';

export default async function ServicesPage() {
  const services = await listServices();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Booking types</p>
        <h1 className="mt-2 font-display text-4xl font-semibold">Services</h1>
      </div>
      <ServiceCreateForm />
      <div className="grid gap-4 md:grid-cols-3">
        {services.map((service) => (
          <section key={service.id} className="rounded-lg border border-border bg-card p-5">
            <p className="font-display text-2xl font-semibold">{service.name}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{service.description}</p>
            <dl className="mt-5 grid gap-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Duration</dt>
                <dd>{service.durationMinutes} min</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Buffer</dt>
                <dd>{service.bufferMinutes} min</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Price</dt>
                <dd>{service.formattedPrice}</dd>
              </div>
            </dl>
            <ServiceUpdateForm service={service} />
          </section>
        ))}
      </div>
    </div>
  );
}
