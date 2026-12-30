// Made-up sample data used on the first visit. Every password is 1234.
function student(id, name, roll, teach, want) {
  const email = `${name.toLowerCase()}.26bcs${roll}@sst.scaler.com`;
  return { id, name, email, password: '1234', teach, want };
}

const sampleData = {
  users: [
    student(1, 'Aarav', 99001, ['Python'], ['Guitar', 'Figma']),
    student(2, 'Meera', 99002, ['Figma'], ['Python']),
    student(3, 'Kabir', 99003, ['Guitar'], ['Video editing', 'Python']),
    student(4, 'Sana', 99004, ['Video editing'], ['Public speaking', 'Python']),
    student(5, 'Rohan', 99005, ['Public speaking', 'Chess'], ['Java']),
    student(6, 'Isha', 99006, ['Java', 'Photography'], ['Chess']),
    student(7, 'Dev', 99007, ['Web development'], ['Photography', 'Guitar']),
    student(8, 'Nisha', 99008, ['Sketching', 'Figma'], ['Web development'])
  ],
  requests: [
    { id: 101, from: 2, to: 1, learn: 'Python', offer: 'Figma', status: 'pending', date: '', reviewedBy: [] },
    { id: 102, from: 1, to: 3, learn: 'Guitar', offer: 'Python', status: 'accepted', date: '2027-01-05T17:00', reviewedBy: [] },
    { id: 103, from: 4, to: 1, learn: 'Python', offer: 'Video editing', status: 'completed', date: '2026-12-20T16:00', reviewedBy: [4] },
    { id: 104, from: 5, to: 6, learn: 'Java', offer: 'Chess', status: 'completed', date: '2026-12-18T11:00', reviewedBy: [5, 6] }
  ],
  reviews: [
    { to: 1, stars: 5, text: 'Explained loops clearly.' },
    { to: 6, stars: 4, text: 'Patient and well prepared.' },
    { to: 5, stars: 5, text: 'Great chess tips.' }
  ]
};
