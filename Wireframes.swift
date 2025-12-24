import SwiftUI

struct WineAppWireframes: View {
    var body: some View {
        TabView {
            HomeScreen()
                .tabItem {
                    Label("ホーム", systemImage: "house")
                }
            SearchScreen()
                .tabItem {
                    Label("検索", systemImage: "magnifyingglass")
                }
            ProfileScreen()
                .tabItem {
                    Label("マイ", systemImage: "person")
                }
        }
    }
}

// MARK: - Home
struct HomeScreen: View {
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    SectionHeader(title: "直近の評価")
                    ForEach(0..<3, id: \.self) { _ in
                        WineCardCompact()
                    }

                    SectionHeader(title: "今週の傾向")
                    TrendCard()
                }
                .padding()
            }
            .navigationTitle("ワインログ")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("記録") {}
                }
            }
        }
    }
}

// MARK: - Search
struct SearchScreen: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                HStack {
                    Image(systemName: "magnifyingglass")
                        .foregroundStyle(.secondary)
                    TextField("ワイン名 / 生産者 / 国", text: .constant(""))
                }
                .padding(12)
                .background(Color(.secondarySystemBackground))
                .clipShape(RoundedRectangle(cornerRadius: 10))

                List {
                    Section("候補") {
                        ForEach(0..<3, id: \.self) { _ in
                            NavigationLink {
                                WineDetailScreen()
                            } label: {
                                WineListRow()
                            }
                        }
                    }

                    Section("見つからない場合") {
                        Button("新規ワインを登録") {}
                    }
                }
                .listStyle(.insetGrouped)
            }
            .padding([.horizontal, .top])
            .navigationTitle("検索")
        }
    }
}

// MARK: - Detail
struct WineDetailScreen: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                WineHero()

                GroupBox(label: Text("基本情報")) {
                    InfoRow(label: "国", value: "フランス")
                    InfoRow(label: "種類", value: "赤")
                    InfoRow(label: "年代", value: "2018")
                    InfoRow(label: "品種", value: "ピノ・ノワール")
                }

                GroupBox(label: Text("あなたの過去レビュー")) {
                    ScoreRow(title: "香り", score: 4)
                    ScoreRow(title: "味わい/バランス", score: 4)
                    ScoreRow(title: "体験満足度", score: 5)
                    Text("メモ: また飲みたい")
                        .foregroundStyle(.secondary)
                }

                GroupBox(label: Text("みんなの平均")) {
                    ScoreRow(title: "香り", score: 3)
                    ScoreRow(title: "味わい/バランス", score: 4)
                    ScoreRow(title: "体験満足度", score: 4)
                }

                GroupBox(label: Text("購入リンク")) {
                    VStack(alignment: .leading, spacing: 8) {
                        Link("楽天で検索", destination: URL(string: "https://www.rakuten.co.jp")!)
                        Link("Amazonで検索", destination: URL(string: "https://www.amazon.co.jp")!)
                        Link("Yahooで検索", destination: URL(string: "https://shopping.yahoo.co.jp")!)
                    }
                }

                Button("レビューを記録") {}
                    .buttonStyle(.borderedProminent)
            }
            .padding()
        }
    }
}

// MARK: - Review Input
struct ReviewInputScreen: View {
    var body: some View {
        Form {
            Section("総合") {
                ScoreSlider(label: "体験満足度", value: 4)
            }

            Section("項目別") {
                ScoreSlider(label: "香り", value: 3)
                ScoreSlider(label: "味わい/バランス", value: 4)
                ScoreSlider(label: "余韻", value: 3)
                ScoreSlider(label: "甘み", value: 2)
                ScoreSlider(label: "酸味", value: 3)
                ScoreSlider(label: "渋み", value: 2)
                ScoreSlider(label: "果実味", value: 4)
            }

            Section("メモ") {
                TextEditor(text: .constant(""))
                    .frame(height: 120)
            }
        }
        .navigationTitle("レビュー記録")
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("保存") {}
            }
        }
    }
}

// MARK: - Profile
struct ProfileScreen: View {
    var body: some View {
        NavigationStack {
            Form {
                Section("統計") {
                    InfoRow(label: "登録数", value: "24")
                    InfoRow(label: "平均満足度", value: "4.1")
                }
                Section("設定") {
                    NavigationLink("嗜好の傾向") {}
                    NavigationLink("アカウント") {}
                }
            }
            .navigationTitle("マイページ")
        }
    }
}

// MARK: - Components
struct SectionHeader: View {
    let title: String

    var body: some View {
        Text(title)
            .font(.headline)
    }
}

struct WineCardCompact: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                RoundedRectangle(cornerRadius: 6)
                    .fill(Color(.systemGray5))
                    .frame(width: 48, height: 64)
                VStack(alignment: .leading) {
                    Text("ブルゴーニュ 2018")
                        .font(.headline)
                    Text("フランス / 赤")
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Text("4.5")
                    .font(.title3)
            }
            Text("香りが華やかでバランスが良い")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .clipShape(RoundedRectangle(cornerRadius: 12))
    }
}

struct WineListRow: View {
    var body: some View {
        HStack {
            RoundedRectangle(cornerRadius: 6)
                .fill(Color(.systemGray5))
                .frame(width: 40, height: 52)
            VStack(alignment: .leading) {
                Text("ピノ・ノワール 2018")
                Text("フランス / 赤")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

struct WineHero: View {
    var body: some View {
        HStack(spacing: 12) {
            RoundedRectangle(cornerRadius: 10)
                .fill(Color(.systemGray5))
                .frame(width: 80, height: 110)
            VStack(alignment: .leading) {
                Text("ブルゴーニュ 2018")
                    .font(.title3)
                    .bold()
                Text("生産者: ドメーヌA")
                    .foregroundStyle(.secondary)
            }
            Spacer()
        }
    }
}

struct TrendCard: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("平均満足度 4.1")
                .font(.headline)
            Text("最多タイプ: 赤 / 次点: 白")
                .foregroundStyle(.secondary)
        }
        .padding()
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(.secondarySystemBackground))
        .clipShape(RoundedRectangle(cornerRadius: 12))
    }
}

struct InfoRow: View {
    let label: String
    let value: String

    var body: some View {
        HStack {
            Text(label)
                .foregroundStyle(.secondary)
            Spacer()
            Text(value)
        }
    }
}

struct ScoreRow: View {
    let title: String
    let score: Int

    var body: some View {
        HStack {
            Text(title)
            Spacer()
            Text(String(score))
        }
    }
}

struct ScoreSlider: View {
    let label: String
    let value: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(label)
                Spacer()
                Text(String(value))
                    .foregroundStyle(.secondary)
            }
            Slider(value: .constant(Double(value)), in: 1...5, step: 1)
        }
        .padding(.vertical, 4)
    }
}

#Preview {
    WineAppWireframes()
}
