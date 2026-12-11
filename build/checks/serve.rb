# Serves the repository for the self-test and collects its result (used by build/check.sh).
#   ruby build/checks/serve.rb <repository dir> <port> <timeout seconds>
# Prints each progress line the self-test posts to /__progress; exits when it posts its result to /__selftest:
# 0 if every check passed, 1 if any failed, 2 if no result came in time.
require 'webrick'
require 'json'
root, port, limit = ARGV[0], ARGV[1].to_i, ARGV[2].to_i
result = nil
$stdout.sync = true
srv = WEBrick::HTTPServer.new(Port: port, BindAddress: '127.0.0.1', DocumentRoot: root,
                              Logger: WEBrick::Log.new(File::NULL), AccessLog: [])
srv.mount_proc('/__progress') { |req, res| puts "  #{req.body.to_s.force_encoding('UTF-8')}"; res.body = 'ok' }
srv.mount_proc('/__selftest') do |req, res|
  result = req.body.to_s.force_encoding('UTF-8'); res.body = 'ok'
  Thread.new { sleep 0.2; srv.shutdown }
end
Thread.new { sleep limit; srv.shutdown }
trap('INT') { srv.shutdown }
srv.start
if result.nil?
  warn "self-test: no result within #{limit} s (the app may have stopped responding)"
  exit 2
end
r = JSON.parse(result)
r['fails'].each { |f| puts "  #{f}" }
puts "self-test: #{r['checks']} checks, #{r['fails'].length} failed, #{r['seconds']} s#{r['full'] ? ' (full)' : ''}"
exit(r['fails'].empty? ? 0 : 1)
