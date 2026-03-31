'use strict';

var userModel = require('../../../models/wmbbusers.js');
var portModel = require('../../../models/port.js');
var lineModel = require('../../../models/line.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(err,userresult) {
			console.log('err=' + err);
			console.log('userresult=' + JSON.stringify(userresult));
			if (err) {
				if (req.query.recent && req.query.recent != '0') {
					portModel.getRecentPorts(req.query.userName, req.query.serv, req.query.line, req.query.type,
						function(err, result) {
							console.log("result=" + result);
							if (!err) {
								res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else if (req.query.getPortByuser) {
					portModel.getPortByuser(userresult.user, req.query.serv, req.query.type,
						function(err, result) {
							console.log("result=" + result);
							if (!err) {
								res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					if (req.query.line > 0) {
						lineModel.getLine(req.query.line, function(err, resLine) {
							if (resLine.length > 0) {
								portModel.getPortCount(req.query.serv, req.query.line, req
									.query.name, req.query.hot, resLine[0].lineType,
									function(err, resultCount) {
										if (!err) {
											portModel.getPorts(req.query.rowCount, req
												.query.pageIndex, req.query.serv,
												req.query.line,
												req.query.name, req.query.hot,
												resLine[0].lineType,
												function(err, result) {
													res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' +
														resultCount[0]
														.totalRows +
														',\"rowCount\":' +
														result.length +
														',\"rows\":' + JSON
														.stringify(result) + '}'
													);
												});
										} else {
											res.end(
												'{\"err\":true,\"errMsg\":\"操作异常。\"}'
												);
										}
									});
							} else {
								res.end('{\"err\":true,\"errMsg\":\"该航线不存在。\"}');
							}
						})
					} else {
						portModel.getPortCount(req.query.serv, req.query.line, req.query.name, req
							.query.hot, '',
							function(err, resultCount) {
								if (!err) {
									portModel.getPorts(req.query.rowCount, req.query.pageIndex,
										req.query.serv, req.query.line,
										req.query.name, req.query.hot, '',
										function(err, result) {
											res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' +
												resultCount[0].totalRows +
												',\"rowCount\":' + result.length +
												',\"rows\":' + JSON.stringify(result) +
												'}');
										});
								} else {
									res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
								}
							});
					}
				}
			} else {
				// if (req.query.getPortByuser) {
				// 	portModel.getPortByuser(0, req.query.serv, req.query.type,
				// 		function(err, result) {
				// 			console.log("result=" + result);
				// 			if (!err) {
				// 				res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
				// 			} else {
				// 				res.end('{"err":true,"errMsg":"操作异常。"}');
				// 			}
				// 		});
				// } else {
				// 	res.end('{"err":true,"errMsg":"操作异常。"}');
				// }
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

	//详情
	router.get('/:port/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				if (req.query.portServ && req.query.portServ != '0') {
					portModel.getPortServs(req.params.port, function(err, result) {
						if (result.length) {
							res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON
								.stringify(result) + '}');
						} else {
							res.end('{\"err\":true,\"errMsg\":\"港口不存在。\"}');
						}
					});
				} else {
					portModel.getPort(req.params.port, function(err, result) {
						if (result.length) {
							res.end('{\"err\":false,\"errMsg\":\"\",\"port\":' + JSON
								.stringify(result[0]) + '}');
						} else {
							res.end('{\"err\":true,\"errMsg\":\"港口不存在。\"}');
						}
					});
				}
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});
};