const memberApiBase = (document.querySelector('meta[name="api-base"]')?.content || '').replace(/\/$/, '');

function createPublicMemberCard(member) {
  const card = document.createElement('article');
  card.className = 'rounded-2xl border border-emerald-100 bg-white p-6 text-center shadow-md transition hover:shadow-lg';

  if (member.photo_url) {
    const photo = document.createElement('img');
    photo.src = new URL(member.photo_url, `${memberApiBase || window.location.origin}/`).href;
    photo.alt = member.name;
    photo.loading = 'lazy';
    photo.className = 'mx-auto mb-4 h-28 w-28 rounded-full border-4 border-emerald-100 object-cover';
    card.append(photo);
  } else {
    const placeholder = document.createElement('div');
    placeholder.className = 'mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-emerald-100 bg-emerald-50 text-5xl';
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.textContent = member.gender === 'Female' ? '👩' : '👨';
    card.append(placeholder);
  }

  const badge = document.createElement('span');
  badge.className = member.is_pastor
    ? 'inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900'
    : 'inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800';
  badge.textContent = member.is_pastor ? 'চার্চ পালক' : member.category;

  const name = document.createElement('h3');
  name.className = 'mt-3 text-lg font-semibold text-gray-900';
  name.textContent = member.name;

  const church = document.createElement('p');
  church.className = 'mt-1 text-sm text-gray-600';
  church.textContent = member.church_name;

  const phone = document.createElement('p');
  phone.className = 'mt-3 text-sm text-gray-600';
  phone.append(document.createTextNode('ফোন: '));
  if (/^[+\d\s()-]+$/.test(member.phone)) {
    const phoneLink = document.createElement('a');
    phoneLink.href = `tel:${member.phone.replace(/[^\d+]/g, '')}`;
    phoneLink.textContent = member.phone;
    phone.append(phoneLink);
  } else {
    phone.append(document.createTextNode(member.phone));
  }

  card.append(badge, name, church, phone);
  return card;
}

async function loadPublicMembers() {
  const grid = document.getElementById('memberGrid');
  if (!grid) return;
  try {
    const response = await fetch(`${memberApiBase}/api/public/members`);
    if (!response.ok) throw new Error(`Member list request failed (${response.status}).`);
    const members = await response.json();
    grid.replaceChildren();
    if (!members.length) {
      const empty = document.createElement('p');
      empty.className = 'col-span-full rounded-xl border border-emerald-100 bg-white p-8 text-center text-gray-600';
      empty.textContent = 'সদস্যদের তথ্য শীঘ্রই যোগ করা হবে।';
      grid.append(empty);
      return;
    }
    members.forEach(member => grid.append(createPublicMemberCard(member)));
  } catch (error) {
    console.info('Member directory API is not connected; showing the saved page content.', error);
  }
}

loadPublicMembers();
